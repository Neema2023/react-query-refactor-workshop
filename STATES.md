# Day 2 – Data Fetching States and Error Handling

## 1. Loading State

Skeleton components provide placeholders while product data is loading:
- `ProductCardSkeleton`
- `ProductGridSkeleton`
- `ProductDetailsSkeleton`

The skeleton layout resembles the content that will appear after loading.

## 2. Success State

When the request succeeds, the application displays the products returned by the API.

## 3. Empty State

The `EmptyState` component displays a helpful message when no products match the current search or category.

## 4. Error State

The `ErrorState` component displays an error message and a Try Again button. The button allows the user to retry the failed request.

## 5. Refreshing State

The application keeps previously loaded products visible while a new request is running. A refresh indicator communicates that updated data is being fetched.

## 6. Stale Data with an Error

If a background refresh fails but cached products are available, the application continues displaying the cached products and shows a warning.

## 7. Offline State

The `useOnlineStatus` custom hook listens for browser online and offline events. An offline message is displayed when the browser loses its network connection.

## 8. Delayed Loading Indicator

The `useDelayedFlag` hook delays the loading indicator to reduce unnecessary flashes during very short requests.

## 9. Error Boundary

The application uses the `react-error-boundary` package through `AppErrorBoundary.jsx`. It provides a fallback screen when a component throws an unexpected rendering error.

## 10. Accessibility

The application uses accessibility features such as:
- `role="alert"` for error messages.
- `aria-busy` for loading content.
- Accessible labels for skeleton components.
- Clear messages for loading, empty, offline, and error states.

## 11. Day 2 Conclusion

Day 2 improved the application's loading experience and error handling. It now provides skeleton screens, retry actions, cached-data handling, offline detection, empty states, delayed loading indicators, and an application-level Error Boundary.