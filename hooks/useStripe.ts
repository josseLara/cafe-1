import { useState, useCallback } from 'react';
import {
  loadStripe,
  Stripe as StripeJS,
  StripeElements,
  StripeCardElement,
} from '@stripe/stripe-js';
import { STRIPE_PUBLIC_KEY } from '@/lib/api/config';

// Instancia de Stripe.js (singleton, se carga una sola vez)
let stripePromise: ReturnType<typeof loadStripe> | null = null;
const getStripe = () => {
  if (!stripePromise) stripePromise = loadStripe(STRIPE_PUBLIC_KEY);
  return stripePromise;
};

// ─────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────

export interface UseStripeState {
  loading: boolean;
  error: string | null;
}

export interface CreatePaymentIntentPayload {
  amount: number;           // en pesos/dólares (ej: 19.99) — el backend lo convierte a centavos
  currency?: string;        // 'usd' | 'ars' | etc.
  customerId?: string;      // Stripe customer ID
  description?: string;
  metadata?: Record<string, string>;
}

export interface CreateSubscriptionPayload {
  customerId: string;
  priceId: string;          // ID del Price en Stripe (ej: price_xxx)
  couponId?: string;
  trialDays?: number;
}

export interface CreateCheckoutPayload {
  lineItems: { price: string; quantity: number }[];
  successUrl: string;       // URL a la que redirige al pagar
  cancelUrl: string;        // URL si cancela
  customerId?: string;
  couponId?: string;
  mode?: 'payment' | 'subscription' | 'setup';
}

export interface CustomerPayload {
  email: string;
  name?: string;
  metadata?: Record<string, string>;
}

// ─────────────────────────────────────────────
// HELPER FETCH
// ─────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${URL_BACKEND}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.message ?? `Error ${res.status}`);
  }

  return res.json();
}

// ─────────────────────────────────────────────
// HOOK PRINCIPAL
// ─────────────────────────────────────────────

export function useStripeService() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async <T>(fn: () => Promise<T>): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err: any) {
      setError(err?.message ?? 'Error desconocido');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── CUSTOMER ──────────────────────────────────

  /**
   * Crea o recupera un Customer de Stripe.
   * Llamalo cuando el usuario se registra o hace login.
   *
   * POST /stripe/customer
   */
  const createOrGetCustomer = useCallback(
    (payload: CustomerPayload) =>
      run(() =>
        apiFetch('/stripe/customer', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      ),
    [run],
  );

  // ── PAGO ÚNICO CON STRIPE.JS ──────────────────

  /**
   * Flujo completo de pago con tarjeta usando Stripe.js + Elements.
   *
   * 1. Tu backend crea el PaymentIntent  → POST /stripe/payment/create-intent
   * 2. Stripe.js confirma el pago en el browser con el clientSecret
   * 3. Los puntos se acumulan automáticamente vía webhook
   *
   * Necesitás tener montado <CardElement> de @stripe/react-stripe-js
   */
  const payWithCard = useCallback(
    async (
      payload: CreatePaymentIntentPayload,
      cardElement: StripeCardElement,
      billingDetails?: { name: string; email?: string },
    ) => {
      return run(async () => {
        // 1. Pedir el PaymentIntent al backend
        const intent = await apiFetch<{ client_secret: string }>(
          '/stripe/payment/create-intent',
          { method: 'POST', body: JSON.stringify(payload) },
        );

        // 2. Confirmar el pago en el browser (nunca sale la tarjeta del browser)
        const stripe = await getStripe();
        if (!stripe) throw new Error('Stripe.js no cargó');

        const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
          intent.client_secret,
          {
            payment_method: {
              card: cardElement,
              billing_details: billingDetails,
            },
          },
        );

        if (stripeError) throw new Error(stripeError.message);
        return paymentIntent; // status: 'succeeded'
      });
    },
    [run],
  );

  // ── CHECKOUT SESSION (redirect) ───────────────

  /**
   * Redirige al usuario a la página de pago de Stripe (Checkout hosted).
   * La opción más simple — Stripe maneja toda la UI del pago.
   *
   * POST /stripe/payment/checkout-session
   * → redirige a session.url
   */
  const redirectToCheckout = useCallback(
    async (payload: CreateCheckoutPayload) => {
      return run(async () => {
        const session = await apiFetch<{ url: string }>(
          '/stripe/payment/checkout-session',
          { method: 'POST', body: JSON.stringify(payload) },
        );
        // Redirigir al checkout de Stripe
        window.location.href = session.url;
        return session;
      });
    },
    [run],
  );

  // ── SUSCRIPCIONES ─────────────────────────────

  /**
   * Crea una suscripción.
   * Devuelve el clientSecret para confirmar con Stripe.js si es necesario.
   *
   * POST /stripe/subscription
   */
  const createSubscription = useCallback(
    async (payload: CreateSubscriptionPayload, cardElement?: StripeCardElement) => {
      return run(async () => {
        const subscription = await apiFetch<any>(
          '/stripe/subscription',
          { method: 'POST', body: JSON.stringify(payload) },
        );

        // Si la suscripción requiere confirmación de pago (status: incomplete)
        const clientSecret =
          subscription?.latest_invoice?.payment_intent?.client_secret;

        if (clientSecret && cardElement) {
          const stripe = await getStripe();
          if (!stripe) throw new Error('Stripe.js no cargó');

          const { error } = await stripe.confirmCardPayment(clientSecret, {
            payment_method: { card: cardElement },
          });

          if (error) throw new Error(error.message);
        }

        return subscription;
      });
    },
    [run],
  );

  /**
   * Cancela una suscripción.
   * immediately: true = ya mismo | false = al final del período
   *
   * POST /stripe/subscription/cancel
   */
  const cancelSubscription = useCallback(
    (subscriptionId: string, immediately = false) =>
      run(() =>
        apiFetch('/stripe/subscription/cancel', {
          method: 'POST',
          body: JSON.stringify({ subscriptionId, immediately }),
        }),
      ),
    [run],
  );

  /**
   * Cambia de plan (upgrade/downgrade).
   *
   * POST /stripe/subscription/update
   */
  const updateSubscription = useCallback(
    (subscriptionId: string, newPriceId: string) =>
      run(() =>
        apiFetch('/stripe/subscription/update', {
          method: 'POST',
          body: JSON.stringify({ subscriptionId, newPriceId }),
        }),
      ),
    [run],
  );

  /**
   * Obtiene las suscripciones activas de un customer.
   *
   * GET /stripe/subscription/customer/:customerId
   */
  const getSubscriptions = useCallback(
    (customerId: string) =>
      run(() => apiFetch(`/stripe/subscription/customer/${customerId}`)),
    [run],
  );

  // ── REEMBOLSOS ────────────────────────────────

  /**
   * Reembolsa un pago (total o parcial).
   * Si no mandás amount → reembolso total.
   *
   * POST /stripe/refund
   */
  const refundPayment = useCallback(
    (paymentIntentId: string, amount?: number) =>
      run(() =>
        apiFetch('/stripe/refund', {
          method: 'POST',
          body: JSON.stringify({ paymentIntentId, amount }),
        }),
      ),
    [run],
  );

  // ── CUPONES ───────────────────────────────────

  /**
   * Valida y aplica un cupón a un customer.
   *
   * POST /stripe/coupon/apply
   */
  const applyCoupon = useCallback(
    (customerId: string, couponId: string) =>
      run(() =>
        apiFetch('/stripe/coupon/apply', {
          method: 'POST',
          body: JSON.stringify({ customerId, couponId }),
        }),
      ),
    [run],
  );

  /**
   * Lista los cupones disponibles (para mostrar en UI).
   *
   * GET /stripe/coupon
   */
  const listCoupons = useCallback(
    () => run(() => apiFetch('/stripe/coupon')),
    [run],
  );

  // ── PUNTOS DE FIDELIDAD ───────────────────────

  /**
   * Consulta cuántos puntos tiene el usuario.
   *
   * GET /stripe/points/:customerId
   */
  const getPoints = useCallback(
    (customerId: string) =>
      run(() => apiFetch<{ customerId: string; points: number }>(`/stripe/points/${customerId}`)),
    [run],
  );

  /**
   * Canjea puntos por un cupón de descuento.
   * Devuelve el couponId para usar en el próximo pago.
   *
   * POST /stripe/points/redeem
   */
  const redeemPoints = useCallback(
    (customerId: string, pointsToRedeem: number) =>
      run(() =>
        apiFetch<{ couponId: string; discountUsd: number; remainingPoints: number }>(
          '/stripe/points/redeem',
          {
            method: 'POST',
            body: JSON.stringify({ customerId, pointsToRedeem }),
          },
        ),
      ),
    [run],
  );

  // ── PRODUCTOS ─────────────────────────────────

  /**
   * Lista los productos activos (planes, items, etc.).
   *
   * GET /stripe/products
   */
  const listProducts = useCallback(
    () => run(() => apiFetch('/stripe/products')),
    [run],
  );

  /**
   * Lista los precios de un producto.
   *
   * GET /stripe/products/:productId/prices
   */
  const listPrices = useCallback(
    (productId: string) =>
      run(() => apiFetch(`/stripe/products/${productId}/prices`)),
    [run],
  );

  // ── MÉTODOS DE PAGO GUARDADOS ─────────────────

  /**
   * Obtiene las tarjetas guardadas del usuario.
   *
   * GET /stripe/customer/:customerId/payment-methods
   */
  const getSavedCards = useCallback(
    (customerId: string) =>
      run(() => apiFetch(`/stripe/customer/${customerId}/payment-methods`)),
    [run],
  );

  return {
    // estado
    loading,
    error,

    // customer
    createOrGetCustomer,

    // pagos
    payWithCard,
    redirectToCheckout,

    // suscripciones
    createSubscription,
    cancelSubscription,
    updateSubscription,
    getSubscriptions,

    // reembolsos
    refundPayment,

    // cupones
    applyCoupon,
    listCoupons,

    // puntos
    getPoints,
    redeemPoints,

    // productos
    listProducts,
    listPrices,

    // tarjetas guardadas
    getSavedCards,
  };
}