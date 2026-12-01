
import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "../api/product";
import { productKeys } from "../api/queryKeys";

export function useFetchCategories() {
  const query = useQuery({
    queryKey: productKeys.categories,

    queryFn: ({ signal }) =>
      fetchCategories({ signal }),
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
}
