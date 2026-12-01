
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createProduct,
  fetchProducts,
} from "../api/product";
import { productKeys } from "../api/queryKeys";

const PRODUCTS_QUERY_KEY = productKeys.list({
  limit: 12,
  skip: 0,
  category: "",
  search: "",
});

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,

    onMutate: async (newProduct) => {
      // Ensure the first products page is available in the cache.
      await queryClient.ensureQueryData({
        queryKey: PRODUCTS_QUERY_KEY,
        queryFn: ({ signal }) =>
          fetchProducts({
            limit: 12,
            skip: 0,
            signal,
          }),
        staleTime: 1000 * 60,
      });

      // Cancel ongoing product list requests.
      await queryClient.cancelQueries({
        queryKey: productKeys.lists(),
      });

      // Save the previous data for rollback.
      const previousProducts = queryClient.getQueryData(
        PRODUCTS_QUERY_KEY
      );

      // Create a temporary product for the optimistic update.
      const optimisticProduct = {
        ...newProduct,
        id: `new-${Date.now()}`,
        rating: 0,
        stock: 0,
        thumbnail: newProduct.thumbnail || "",
        images: newProduct.thumbnail
          ? [newProduct.thumbnail]
          : [],
      };

      queryClient.setQueryData(
        PRODUCTS_QUERY_KEY,
        (oldData) => ({
          ...oldData,
          products: [
            optimisticProduct,
            ...(oldData?.products || []),
          ].slice(0, 12),
          total: (oldData?.total || 0) + 1,
        })
      );

      return {
        previousProducts,
        optimisticProduct,
      };
    },

    // Restore the previous cache if creation fails.
    onError: (_error, _newProduct, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(
          PRODUCTS_QUERY_KEY,
          context.previousProducts
        );
      }
    },

    // Replace the temporary product with the API response.
    onSuccess: (savedProduct, _newProduct, context) => {
      queryClient.setQueryData(
        PRODUCTS_QUERY_KEY,
        (oldData) => {
          if (!oldData?.products) return oldData;

          return {
            ...oldData,
            products: oldData.products.map((product) =>
              product.id === context?.optimisticProduct?.id
                ? {
                    ...context.optimisticProduct,
                    ...savedProduct,
                    thumbnail:
                      savedProduct.thumbnail ||
                      context.optimisticProduct.thumbnail,
                    images:
                      savedProduct.images?.length
                        ? savedProduct.images
                        : context.optimisticProduct.images,
                  }
                : product
            ),
          };
        }
      );
    },

  });
}
