
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProduct } from "../api/product";
import { productKeys } from "../api/queryKeys";

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, product }) => updateProduct(id, product),

    onMutate: async ({ id, product }) => {
      await queryClient.cancelQueries({
        queryKey: productKeys.all,
      });

      // Save cached product data for rollback.
      const previousQueries = queryClient.getQueriesData({
        queryKey: productKeys.all,
      });

      // Update cached product details and product lists.
      queryClient.setQueriesData(
        { queryKey: productKeys.all },
        (oldData) => {
          if (Array.isArray(oldData)) {
            return oldData.map((item) =>
              String(item.id) === String(id)
                ? { ...item, ...product }
                : item
            );
          }

          if (oldData?.products) {
            return {
              ...oldData,
              products: oldData.products.map((item) =>
                String(item.id) === String(id)
                  ? { ...item, ...product }
                  : item
              ),
            };
          }

          return oldData;
        }
      );

      return { previousQueries };
    },

    onError: (_error, _variables, context) => {
      context?.previousQueries?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },

    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: productKeys.all,
        refetchType: "none",
      }),
  });
}
