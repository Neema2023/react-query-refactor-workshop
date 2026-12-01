
export default function ProductDetailsSkeleton() {
  return (
    <main
      aria-label="Loading product details"
      aria-busy="true"
      className="max-w-5xl mx-auto p-6 animate-pulse"
    >
      <div className="h-8 bg-gray-200 rounded w-40 mb-8" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="h-80 bg-gray-200 rounded-lg" />

        <section>
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-6" />

          <div className="h-4 bg-gray-200 rounded w-full mb-3" />
          <div className="h-4 bg-gray-200 rounded w-5/6 mb-3" />
          <div className="h-4 bg-gray-200 rounded w-4/6 mb-6" />

          <div className="h-8 bg-gray-200 rounded w-24 mb-6" />
          <div className="h-10 bg-gray-200 rounded w-36" />
        </section>
      </div>
    </main>
  );
}
