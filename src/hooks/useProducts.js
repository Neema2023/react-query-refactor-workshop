
import {
  keepPreviousData,
  useQuery,
} from "@tanstack/react-query";

import {
  fetchProducts,
  fetchProductsByCategory,
  searchProducts,
} from "../api/product";

import { productKeys } from "../api/queryKeys";

export function useProducts({
  limit = 12,
  skip = 0,
  category = "",
  search = "",
} = {}) {
  const filters = {
    limit,
    skip,
    category,
    search,
  };

  const query = useQuery({
    queryKey: productKeys.list(filters),

    queryFn: ({ signal }) => {
      if (search.trim()) {
        return searchProducts(search.trim(), {
          limit,
          skip,
          signal,
        });
      }

      if (category) {
        return fetchProductsByCategory(category, {
          limit,
          skip,
          signal,
        });
      }

      return fetchProducts({
        limit,
        skip,
        signal,
      });
    },

    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,
  });

  return {
    status: query.isPending ? "loading" : query.status,
    data: query.data,
    error: query.error,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isRefetching: query.isRefetching,
    isError: query.isError,
    isSuccess: query.isSuccess,
    isPlaceholderData: query.isPlaceholderData,
    isStale: query.isStale,
    refetch: query.refetch,
  };
}
