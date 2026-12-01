import { useEffect, useState } from "react";
import {
  Link,
  Route,
  Routes,
  useSearchParams,
  useLocation,
} from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { fetchProducts } from "./api/product";
import { productKeys } from "./api/queryKeys";

import { useProducts } from "./hooks/useProducts";
import { useFetchCategories } from "./hooks/userFetchCategories";
import { useDeleteProduct } from "./hooks/useDeleteProduct";
import { useDelayedFlag } from "./hooks/useDelayedFlag";
import { useOnlineStatus } from "./hooks/useOnlineStatus";

import ProductGridSkeleton from "./components/ProductGridSkeleton";
import ErrorState from "./components/ErrorState";
import EmptyState from "./components/EmptyState";

import PageDetails from "./pages/PageDetails";
import PageCategories from "./pages/PageCategories";
import PageAddProduct from "./pages/PageAddProduct";
import PageInfiniteScroll from "./pages/PageInfiniteScroll";

const PAGE_SIZE = 12;

// Generate numbered pagination with ellipses.
function getPageNumbers(currentPage, totalPages) {
  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  const visiblePages = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const result = [];

  visiblePages.forEach((page, index) => {
    if (index > 0) {
      const previousPage = visiblePages[index - 1];

      if (page - previousPage === 2) {
        result.push(previousPage + 1);
      } else if (page - previousPage > 2) {
        result.push(`ellipsis-${page}`);
      }
    }

    result.push(page);
  });

  return result;
}

// Reusable centered navigation with per-button colors.
const NAV_ITEMS = [
  {
    to: "/",
    label: "Products",
    color: "bg-emerald-500 hover:bg-emerald-600",
    activeColor: "bg-emerald-600 ring-2 ring-emerald-300",
  },
  {
    to: "/categories",
    label: "Categories",
    color: "bg-violet-500 hover:bg-violet-600",
    activeColor: "bg-violet-600 ring-2 ring-violet-300",
  },
  {
    to: "/products/add",
    label: "+ Add Product",
    color: "bg-amber-500 hover:bg-amber-600",
    activeColor: "bg-amber-600 ring-2 ring-amber-300",
  },
  {
    to: "/infinite-scroll",
    label: "Infinite Scroll",
    color: "bg-sky-500 hover:bg-sky-600",
    activeColor: "bg-sky-600 ring-2 ring-sky-300",
  },
];

function AppNav() {
  const { pathname } = useLocation();

  return (
    <nav className="flex flex-wrap items-center justify-center gap-4 text-lg font-bold">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.to;

        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={isActive ? "page" : undefined}
            className={`
              px-5 py-2.5 rounded-lg text-white shadow-md
              transition-all duration-200 ease-in-out
              hover:shadow-lg hover:-translate-y-0.5
              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400
              ${isActive ? item.activeColor : item.color}
            `}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

// Search form component - redesigned.
function ProductSearchForm({ initialValue, onSearch }) {
  const [value, setValue] = useState(initialValue);

  function handleSubmit(event) {
    event.preventDefault();
    onSearch(value);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label
        htmlFor="product-search"
        className="block font-medium mb-2 text-gray-800"
      >
        Search products
      </label>

      <div className="flex gap-2">
        <div className="relative flex-1 min-w-0">
          {/* Search icon */}
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
            />
          </svg>

          <input
            id="product-search"
            type="search"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Search by product name..."
            className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2.5 bg-white
                       transition focus:outline-none focus:ring-2 focus:ring-emerald-400
                       focus:border-emerald-400 placeholder:text-gray-400"
          />
        </div>

        <button
          type="submit"
          className="bg-emerald-600 text-white font-medium px-5 py-2.5 rounded-lg shadow-md
                     transition-all duration-200 hover:bg-emerald-700 hover:shadow-lg
                     hover:-translate-y-0.5
                     focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-400"
        >
          Search
        </button>
      </div>
    </form>
  );
}

// Main products page.
function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const isOnline = useOnlineStatus();

  // Read pagination and filters from the URL.
  const page = Math.max(
    1,
    Number(searchParams.get("page")) || 1
  );

  const category = searchParams.get("category") || "";
  const search = searchParams.get("q") || "";

  const deleteMutation = useDeleteProduct();

  // Fetch products using React Query.
  const {
    status,
    data,
    error,
    isPlaceholderData,
    isFetching,
    isError,
    refetch,
  } = useProducts({
    limit: PAGE_SIZE,
    skip: (page - 1) * PAGE_SIZE,
    category,
    search,
  });

  // Delay the initial loading indicator.
  const showLoading = useDelayedFlag(
    status === "loading",
    200
  );

  // Fetch categories independently.
  const categoriesQuery = useFetchCategories();

  const totalPages = data
    ? Math.ceil(data.total / PAGE_SIZE)
    : 0;

  // Calculate displayed product range.
  const startItem = data?.total
    ? (page - 1) * PAGE_SIZE + 1
    : 0;

  const endItem = data
    ? Math.min(page * PAGE_SIZE, data.total)
    : 0;

  // Scroll to top when page changes.
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [page]);

  // Prefetch the next page.
  useEffect(() => {
    if (!data || page >= totalPages || category || search) {
      return;
    }

    const nextSkip = page * PAGE_SIZE;

    queryClient.prefetchQuery({
      queryKey: productKeys.list({
        limit: PAGE_SIZE,
        skip: nextSkip,
        category: "",
        search: "",
      }),
      queryFn: ({ signal }) =>
        fetchProducts({
          limit: PAGE_SIZE,
          skip: nextSkip,
          signal,
        }),
      staleTime: 1000 * 60,
    });
  }, [
    data,
    page,
    totalPages,
    category,
    search,
    queryClient,
  ]);

  // Change the current page.
  function changePage(newPage) {
    if (
      newPage < 1 ||
      (totalPages && newPage > totalPages)
    ) {
      return;
    }

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("page", String(newPage));
      return next;
    });
  }

  // Filter products by category.
  function changeCategory(event) {
    const selectedCategory = event.target.value;

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      next.delete("q");
      next.delete("page");

      if (selectedCategory) {
        next.set("category", selectedCategory);
      } else {
        next.delete("category");
      }

      return next;
    });
  }

  // Search products.
  function submitSearch(value) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      const normalizedValue = value.trim();

      next.delete("category");
      next.delete("page");

      if (normalizedValue) {
        next.set("q", normalizedValue);
      } else {
        next.delete("q");
      }

      return next;
    });
  }

  // Delete a product after confirmation.
  function handleDelete(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.title}"?`
    );

    if (confirmed) {
      deleteMutation.mutate(product.id);
    }
  }

  return (
    <main className="p-4 min-h-screen bg-gray-50">
      <section className="w-full max-w-6xl mx-auto">

        {/* Navigation - centered with per-button colors */}
        <AppNav />

        {/* Offline banner */}
        {!isOnline && (
          <div
            role="alert"
            className="bg-amber-100 text-amber-900 p-3 rounded-md mt-4"
          >
            You are offline. Previously loaded products may still be available.
          </div>
        )}

        {/* Page heading */}
        <header className="mt-8 mb-5">
          <h1 className="text-3xl font-bold">
            Products Directory
          </h1>

          <p className="text-gray-600 mt-1">
            Browse, search and manage products.
          </p>
        </header>

        {/* Search and category filters - redesigned */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <ProductSearchForm
              key={search}
              initialValue={search}
              onSearch={submitSearch}
            />

            <div>
              <label
                htmlFor="category-filter"
                className="block font-medium mb-2 text-gray-800"
              >
                Filter by category
              </label>

              <div className="relative">
                {/* Tag icon */}
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 7h.01M7 3h5a2 2 0 011.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z"
                  />
                </svg>

                <select
                  id="category-filter"
                  value={category}
                  onChange={changeCategory}
                  disabled={categoriesQuery.status === "loading"}
                  className="w-full appearance-none border border-gray-300 rounded-lg
                             pl-10 pr-10 py-2.5 bg-white
                             transition focus:outline-none focus:ring-2
                             focus:ring-violet-400 focus:border-violet-400
                             disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <option value="">All categories</option>

                  {categoriesQuery.data?.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {/* Chevron icon */}
                <svg
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>

              {categoriesQuery.status === "error" && (
                <p
                  role="alert"
                  className="text-red-600 text-sm mt-2"
                >
                  Could not load categories.
                </p>
              )}
            </div>
          </div>

          {(category || search) && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-3">
              <span className="text-sm text-gray-500">
                Active filters:
              </span>

              {search && (
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-sm">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                    />
                  </svg>
                  {search}
                </span>
              )}

              {category && (
                <span className="inline-flex items-center gap-1 bg-violet-50 text-violet-700 px-3 py-1 rounded-full text-sm">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 7h.01M7 3h5a2 2 0 011.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                  {category}
                </span>
              )}

              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="text-sm text-red-600 hover:text-red-700 hover:underline font-medium ml-auto"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Initial loading state */}
        {status === "loading" && showLoading && (
          <div className="mt-6">
            <h2 className="text-xl font-bold mb-4">
              Loading Products...
            </h2>

            <ProductGridSkeleton count={12} />
          </div>
        )}

        {/* Initial error state */}
        {isError && !data && (
          <ErrorState
            message={error?.message || "Could not load products."}
            onRetry={() => refetch()}
          />
        )}

        {/* Products with cached data */}
        {data && (
          <>
            {/* Refreshing indicator */}
            {isFetching && (
              <p
                role="status"
                aria-live="polite"
                className="text-sm text-blue-700 bg-blue-50 p-3 rounded-md mb-4"
              >
                {isPlaceholderData
                  ? "Loading the selected products..."
                  : "Refreshing products..."}
              </p>
            )}

            {/* Stale data with refresh error */}
            {isError && (
              <div
                role="alert"
                className="bg-amber-50 text-amber-800 border border-amber-200 p-4 rounded-md mb-4"
              >
                <p className="font-semibold">
                  Could not refresh products.
                </p>

                <p className="text-sm mt-1">
                  Your previously loaded products are still displayed.
                  {error?.message ? ` ${error.message}` : ""}
                </p>

                <button
                  type="button"
                  onClick={() => refetch()}
                  className="underline font-medium mt-2"
                >
                  Try refreshing again
                </button>
              </div>
            )}

            {/* Products heading */}
            <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
              <div>
                <h2 className="text-xl font-bold">
                  {search
                    ? `Search results for "${search}"`
                    : category
                      ? category
                      : "All Products"}
                </h2>

                <p className="text-sm text-gray-600">
                  Showing {startItem}–{endItem} of {data.total} products
                </p>
              </div>

              <p className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </p>
            </div>

            {/* Delete error */}
            {deleteMutation.isError && (
              <p
                role="alert"
                className="text-red-600 mb-4"
              >
                Delete failed: {deleteMutation.error.message}
              </p>
            )}

            {/* Empty state */}
            {data.products.length === 0 ? (
              <EmptyState
                title="No products found"
                message="Try another search or category."
              />
            ) : (
              <ul
                aria-busy={isFetching}
                className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity ${
                  isFetching
                    ? "opacity-60"
                    : "opacity-100"
                }`}
              >
                {data.products.map((product) => (
                  <li
                    className="bg-white p-4 rounded-md shadow-md flex flex-col"
                    key={product.id}
                  >
                    <img
                      src={
                        product.thumbnail ||
                        product.images?.[0]
                      }
                      alt={product.title}
                      className="w-full h-48 object-cover rounded-md mb-3"
                    />

                    <Link
                      to={`/products/${product.id}`}
                      className="text-lg font-bold hover:text-green-600"
                    >
                      {product.title}
                    </Link>

                    <p className="text-sm text-gray-600 line-clamp-3 mt-1">
                      {product.description}
                    </p>

                    <p className="text-sm text-gray-500 mt-2">
                      {product.category}
                    </p>

                    <div className="flex justify-between items-center mt-3">
                      <span className="font-bold text-green-600">
                        ${product.price}
                      </span>

                      <span className="text-sm text-gray-500">
                        Rating: {product.rating}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      disabled={
                        deleteMutation.isPending &&
                        deleteMutation.variables === product.id
                      }
                      className="mt-4 bg-[#E8D5C4] text-[#604B3E] px-3 py-2 rounded-md hover:bg-[#D8BFA9] hover:text-[#49372D] transition-colors duration-200 disabled:opacity-50"
                    >
                      {deleteMutation.isPending &&
                      deleteMutation.variables === product.id
                        ? "Deleting..."
                        : "Delete Product"}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Numbered pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Product pagination"
                className="flex flex-wrap justify-center items-center gap-2 mt-8 mb-6"
              >
                <button
                  type="button"
                  onClick={() => changePage(page - 1)}
                  disabled={page === 1}
                  className="px-3 py-2 rounded border bg-white disabled:opacity-40"
                >
                  Previous
                </button>

                {getPageNumbers(page, totalPages).map((pageNumber) => {
                  if (typeof pageNumber === "string") {
                    return (
                      <span
                        key={pageNumber}
                        aria-hidden="true"
                        className="px-2 py-2 text-gray-500"
                      >
                        ...
                      </span>
                    );
                  }

                  return (
                    <button
                      type="button"
                      key={pageNumber}
                      onClick={() => changePage(pageNumber)}
                      aria-current={
                        page === pageNumber
                          ? "page"
                          : undefined
                      }
                      className={`px-3 py-2 rounded border ${
                        page === pageNumber
                          ? "bg-green-600 text-white border-green-600"
                          : "bg-white hover:bg-green-100"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => changePage(page + 1)}
                  disabled={page === totalPages}
                  className="px-3 py-2 rounded border bg-white disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}

// Application routes.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ProductsPage />} />

      <Route
        path="/products/:id"
        element={<PageDetails />}
      />

      <Route
        path="/categories"
        element={<PageCategories />}
      />

      <Route
        path="/products/add"
        element={<PageAddProduct />}
      />

      <Route
        path="/infinite-scroll"
        element={<PageInfiniteScroll />}
      />
    </Routes>
  );
}