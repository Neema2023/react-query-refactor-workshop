
import { useInfiniteQuery } from "@tanstack/react-query";

import { fetchProducts } from "../api/product";
import { productKeys } from "../api/queryKeys";

const PAGE_SIZE = 12;

export function useInfiniteProducts() {
  return useInfiniteQuery({
    queryKey: productKeys.infinite(),

    queryFn: ({ pageParam, signal }) =>
      fetchProducts({
        limit: PAGE_SIZE,
        skip: pageParam,
        signal,
      }),

    initialPageParam: 0,

    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.limit;

      return nextSkip < lastPage.total
        ? nextSkip
        : undefined;
    },
  });
}
