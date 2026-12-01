# Day 1 – Data Fetching Architecture

## 1. API Service Layer

The application uses a centralized Axios client in `src/api/client.js`.

Product API functions are separated into `src/api/product.js`. These functions handle:
- Fetching paginated products.
- Fetching a product by ID.
- Fetching product categories.
- Fetching products by category.
- Searching products.
- Creating, updating, and deleting products.

The API functions are independent of React components and hooks.

## 2. React Query

React Query manages server state through custom hooks:
- `useProducts`
- `useProductsById`
- `useFetchCategories`
- `useCreateProduct`
- `useDeleteProduct`

Query keys include the relevant parameters so that different pages, categories, and searches have separate cache entries.

## 3. Parallel Data Fetching

Products and Categories are fetched independently.

I verified this using Chrome Developer Tools:
- Opened the Network tab.
- Selected Fetch/XHR.
- Enabled Disable cache.
- Refreshed the application.
- Observed both the Products and Categories requests.

Both requests appeared independently in the Network tab.

## 4. URL State

Search, category selection, and pagination are synchronized with URL query parameters.

This makes it possible to navigate between pages and preserve the current filters using browser navigation.

## 5. Product Mutations

The application supports:
- Adding products using a POST request.
- Deleting products using a DELETE request.
- Optimistic cache updates.
- Restoring previous cached data if a mutation fails.

I tested adding a product and confirmed that it appeared in the Products list.

I also tested deleting a product and confirmed that it disappeared from the list.

## 6. Limitations of useEffect-Based Fetching

When fetching data manually with useEffect and useState, developers must manage loading, error, and success states themselves.

They must also handle request cancellation, caching, duplicate requests, stale data, and refetching.

React Query simplifies this process by providing caching, query status, automatic refetching, request cancellation through AbortSignal, and mutation management.

## 7. Day 1 Conclusion

The application now uses a separated API service layer and React Query for server-state management. Product listing, searching, category filtering, pagination, adding, and deleting products have been implemented and tested.


# Day 3 – React Query and Server State Management

## 1. React Query Devtools

Installed and integrated `@tanstack/react-query-devtools`.

The Devtools panel helps inspect:
- Active queries.
- Query keys.
- Cached data.
- Query status.
- Stale and fresh queries.

## 2. Query Key Factory

Created `src/api/queryKeys.js` to centralize product query keys.

The factory provides keys for:
- All product queries.
- Product lists.
- Individual product details.
- Multiple product IDs.
- Product categories.

This makes cache management and invalidation more consistent.

## 3. Mutations

Implemented three product mutations:

- Create: adds a product using a POST request.
- Update: edits product details using a PUT request.
- Delete: removes a product using a DELETE request.

Optimistic updates make changes appear immediately in the interface. Previous cached data is restored if a mutation fails.

## 4. Cache Management

Used:
- `setQueryData` to update cached data.
- `setQueriesData` to update multiple cached queries.
- `getQueriesData` to save cached data for rollback.
- `cancelQueries` to prevent conflicting requests.
- `invalidateQueries` to mark cached queries as stale.

## 5. Parallel and Dependent Queries

Products and categories are fetched independently, allowing them to load in parallel.

The `useProductsById` hook uses `Promise.all` to fetch multiple product details concurrently. Its query is enabled only when IDs are provided.

## 6. React Query Compared with SWR

| Feature | React Query | SWR |
|---|---|---|
| Data fetching | useQuery | useSWR |
| Mutations | useMutation | useSWRMutation |
| Cache management | QueryClient | Built-in cache |
| Devtools | Official Devtools | Community tools |
| Pagination | useQuery and useInfiniteQuery | useSWRInfinite |
| Request revalidation | Automatic options | Focus and reconnect revalidation |

Both libraries simplify server-state management, caching, and revalidation. React Query provides a comprehensive mutation and query-management API, while SWR offers a lightweight data-fetching approach.

## 7. Day 3 Conclusion

The application now uses React Query for fetching, caching, and managing server data. Query keys are centralized, and create, update, and delete operations have been implemented and tested.



# Day 4 – Pagination Patterns and Infinite Scrolling

## 1. Offset-Based Pagination

The application uses offset-based pagination with the DummyJSON API.

The API receives:
- `limit`: Number of products to retrieve.
- `skip`: Number of products to skip.

For example:
- Page 1: limit=12, skip=0.
- Page 2: limit=12, skip=12.
- Page 3: limit=12, skip=24.

This approach allows the application to retrieve products in smaller groups instead of loading everything at once.

## 2. Numbered Pagination

Implemented numbered pagination using React Query.

Features include:
- Previous and Next buttons.
- Numbered page buttons.
- Ellipses for large page ranges.
- Current page highlighting.
- Displaying the product range, such as Showing 1–12 of 194 products.
- URL synchronization using React Router search parameters.
- Browser Back and Forward navigation.
- Smooth scrolling to the top when changing pages.

## 3. Keeping Previous Data

Used `placeholderData: keepPreviousData` in the `useProducts` hook.

This keeps previously loaded products visible while the next page is loading, reducing unnecessary layout changes.

## 4. Prefetching

Implemented next-page prefetching with `queryClient.prefetchQuery()`.

The next page is requested before the user navigates to it. This can make page navigation faster.

The query key factory ensures that prefetched data uses the same cache key as the regular product query.

## 5. Infinite Queries

Created `useInfiniteProducts.js` using React Query's `useInfiniteQuery`.

The hook uses:
- `initialPageParam` to define the first offset.
- `fetchNextPage` to retrieve another group of products.
- `getNextPageParam` to calculate the next offset.
- `hasNextPage` to determine whether more products are available.

## 6. Load More and Automatic Infinite Scrolling

Created a separate Infinite Scroll page.

Implemented:
- A Load More Products button.
- Automatic loading with the IntersectionObserver API.
- A loading indicator while fetching additional products.
- A loaded-products counter.
- An end-of-results message.
- An error message and retry option when fetching another page fails.

The Load More button remains available for manual loading.

## 7. Pagination Strategies Compared

| Strategy | Description | Suitable Use |
|---|---|---|
| Offset-based | Uses limit and skip | Standard product directories |
| Page-number | Uses page numbers to navigate | Numbered pagination |
| Cursor-based | Uses a cursor representing a position in the dataset | Large or frequently changing datasets |
| Infinite query | Retrieves additional pages without replacing previous pages | Continuous browsing and feeds |

## 8. Day 4 Conclusion

The application now supports numbered pagination and infinite scrolling.

Numbered pagination allows users to navigate directly between pages, while infinite scrolling loads additional products as users browse.

The two approaches are available on separate pages so users can experience and compare both patterns.
