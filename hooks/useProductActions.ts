import { useState } from 'react';
import { useAuthStore, useItemsStore } from '@/lib/store';
import { GQL_ENDPOINT } from '@/lib/endpoint';

const CREATE_PRODUCT_MUTATION = `
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(createProductInput: $input) { id name }
  }
`;

const UPDATE_PRODUCT_MUTATION = `
  mutation UpdateProduct($input: UpdateProductInput!) {
    updateProduct(updateProductInput: $input) { id name }
  }
`;

export function useProductActions() {
  const [loading, setLoading] = useState(false);
  const { token, user } = useAuthStore();
  const { addItem } = useItemsStore();

  const handleProduct = async (formData: any, isEdit = false, productId?: string) => {
    setLoading(true);
    try {
      const query = isEdit ? UPDATE_PRODUCT_MUTATION : CREATE_PRODUCT_MUTATION;
      
      // Estructura para UpdateProductInput (que requiere el ID) o CreateProductInput
      const input: any = {
        name: formData.title,
        category: formData.category,
        pricePerDay: parseFloat(formData.price),
        description: formData.description,
        images: formData.images,
        productLocation: {
          address: formData.address,
          city: formData.city || "Ciudad Ejemplo",
          coordinates: formData.coordinates
        }
      };

      if (isEdit) input.id = productId;
      else input.owner = user?.id;

      const response = await fetch(GQL_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          query,
          variables: { input },
        }),
      });

      const result = await response.json();
      if (result.errors) throw new Error(result.errors[0].message);

      if (!isEdit) addItem(result.data.createProduct);
      
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return { handleProduct, loading };
}