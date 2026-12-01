
import { useQuery } from "@tanstack/react-query";
import { fetchProduct } from "../api/product";
import { productKeys } from "../api/queryKeys";

export const useProductsById = (ids = []) => {
  const query = useQuery({
    queryKey: productKeys.byIds(ids),

    queryFn: ({ signal }) =>
      Promise.all(
        ids.map((id) => fetchProduct(id, { signal }))
      ),

    enabled: ids.length > 0,
  });

  return {
    status: query.isPending
      ? "loading"
      : query.isError
        ? "error"
        : "success",
    data: query.data,
    error: query.error,
  };
};
