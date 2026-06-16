import { useState } from 'react';
import { useAuthStore, useItemsStore } from '@/lib/store';
import { GQL_ENDPOINT } from '@/lib/endpoint';

const CREATE_PRODUCT_MUTATION = `
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(createProductInput: $input) {
      id
      name
      pricePerDay
    }
  }
`;

export function usePublishProduct() {
  const [loading, setLoading] = useState(false);
  const { token, user } = useAuthStore();
  const { addItem } = useItemsStore();

  const publish = async (formData: any) => {
    setLoading(true);
    try {
      const response = await fetch(GQL_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          query: CREATE_PRODUCT_MUTATION,
          variables: {
            input: {
              name: formData.title,
              category: formData.category,
              pricePerDay: parseFloat(formData.price),
              description: formData.description,
              images: formData.images, // <--- PASAMOS LAS URLS DE LAS IMÁGENES
              productLocation: {
                address: formData.address,
                city: "Ciudad Ejemplo", 
                // USAMOS LAS COORDENADAS DEL ESTADO DEL FORMULARIO
                coordinates: formData.coordinates || [40.4168, -3.7038] 
              },
              owner: user?.id
            }
          },
        }),
      });

      const result = await response.json();
      if (result.errors) throw new Error(result.errors[0].message);

      addItem(result.data.createProduct);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return { publish, loading };
}