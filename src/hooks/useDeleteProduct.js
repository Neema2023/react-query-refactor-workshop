
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteProduct } from "../api/product";
import { productKeys } from "../api/queryKeys";

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,

    onMutate: async (productId) => {
      // Cancel ongoing product list requests.
      await queryClient.cancelQueries({
        queryKey: productKeys.lists(),
      });

      // Save all cached product lists for rollback.
      const previousProducts = queryClient.getQueriesData({
        queryKey: productKeys.lists(),
      });

      // Optimistically remove the selected product.
      queryClient.setQueriesData(
        { queryKey: productKeys.lists() },
        (oldData) => {
          if (!oldData?.products) return oldData;

          const exists = oldData.products.some(
            (product) => product.id === productId
          );

          if (!exists) return oldData;

          return {
            ...oldData,
            products: oldData.products.filter(
              (product) => product.id !== productId
            ),
            total: Math.max(0, oldData.total - 1),
          };
        }
      );

      return { previousProducts };
    },

    // Restore cached lists if deletion fails.
    onError: (_error, _productId, context) => {
      context?.previousProducts?.forEach(
        ([queryKey, oldData]) => {
          queryClient.setQueryData(queryKey, oldData);
        }
      );
    },

    // Mark lists stale without immediately refetching.
    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: productKeys.lists(),
        refetchType: "none",
      }),
  });
}
