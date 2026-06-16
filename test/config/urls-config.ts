import { VisualTestConfig } from '../core/types';
import { AuthActions } from '../pages/auth.actions';

export const appsToTest: VisualTestConfig[] = [
  // --- PROYECTO 1: CAFÉ APP ---
  {
    name: 'cafe-home',
    url: `${process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000'}/`, // Home pública
    fullPage: true,
  },
  {
    name: 'cafe-dashboard-interno',
    url: `${process.env.PLAYWRIGHT_TEST_BASE_URL || 'http://localhost:3000'}/login`, // Entra por login
    fullPage: false,
    // 🔥 AQUÍ CORRE LA LÓGICA PERSONALIZADA ANTES DE LA FOTO
    // beforeTest: async (page) => {
    //   await AuthActions.loginToPayload(page);
    // }
  }
];