
import { useEffect, useRef } from "react";

import { useInfiniteProducts } from "../hooks/useInfiniteProducts";

export default function InfiniteProductsSection() {
  const observerTarget = useRef(null);

  const {
    data,
    error,
    isPending,
    isError,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteProducts();

  const products =
    data?.pages.flatMap((page) => page.products) ?? [];

  const totalProducts = data?.pages[0]?.total ?? 0;

  // Automatically load more products near the bottom.
  useEffect(() => {
    const target = observerTarget.current;

    if (
      !target ||
      !hasNextPage ||
      isFetchingNextPage ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      {
        rootMargin: "200px",
      }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  if (isPending) {
    return (
      <section className="mt-12 bg-white p-6 rounded-lg shadow-sm">
        <h2 className="text-2xl font-bold mb-3">
          Infinite Scroll Products
        </h2>

        <p role="status">Loading products...</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mt-12 bg-white p-6 rounded-lg shadow-sm">
        <h2 className="text-2xl font-bold mb-3">
          Infinite Scroll Products
        </h2>

        <p role="alert" className="text-red-600">
          {error.message}
        </p>
      </section>
    );
  }

  return (
    <section className="mt-12 bg-white p-6 rounded-lg shadow-sm">
      <header className="mb-6">
        <h2 className="text-2xl font-bold">
          Infinite Scroll Products
        </h2>

        <p className="text-gray-600 mt-1">
          More products load automatically as you scroll down.
        </p>

        <p
          role="status"
          aria-live="polite"
          className="text-sm text-green-700 mt-3"
        >
          Loaded {products.length} of {totalProducts} products
        </p>
      </header>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.map((product) => (
          <li
            key={product.id}
            className="border rounded-lg p-3 flex flex-col"
          >
            <img
              src={product.thumbnail || product.images?.[0]}
              alt={product.title}
              loading="lazy"
              className="w-full h-40 object-cover rounded-md mb-3"
            />

            <h3 className="font-semibold">
              {product.title}
            </h3>

            <p className="font-bold text-green-600 mt-2">
              ${product.price}
            </p>
          </li>
        ))}
      </ul>

      {/* IntersectionObserver watches this element. */}
      <div
        ref={observerTarget}
        className="h-4"
        aria-hidden="true"
      />

      <div className="flex flex-col items-center gap-3 mt-6">
        {isFetchingNextPage && (
          <p role="status" aria-live="polite">
            Loading more products...
          </p>
        )}

        {isFetchNextPageError && (
          <div role="alert" className="text-center">
            <p className="text-red-600 mb-2">
              Could not load more products.
            </p>

            <button
              type="button"
              onClick={() => fetchNextPage()}
              className="text-blue-600 underline"
            >
              Try again
            </button>
          </div>
        )}

        {hasNextPage ? (
          <button
            type="button"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {isFetchingNextPage
              ? "Loading..."
              : "Load More Products"}
          </button>
        ) : (
          <p role="status" className="text-gray-600">
            You have loaded all products.
          </p>
        )}
      </div>
    </section>
  );
}
