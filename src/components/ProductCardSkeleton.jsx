
export default function ProductCardSkeleton() {
  return (
    <li
      aria-hidden="true"
      className="bg-white p-4 rounded-md shadow-md flex flex-col animate-pulse"
    >
      <div className="w-full h-48 bg-gray-200 rounded-md mb-3" />

      <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />

      <div className="h-3 bg-gray-200 rounded w-full mb-2" />
      <div className="h-3 bg-gray-200 rounded w-5/6 mb-3" />

      <div className="h-3 bg-gray-200 rounded w-1/3 mt-2" />

      <div className="flex justify-between items-center mt-4">
        <div className="h-5 bg-gray-200 rounded w-16" />
        <div className="h-4 bg-gray-200 rounded w-20" />
      </div>

      <div className="h-9 bg-gray-200 rounded-md mt-4" />
    </li>
  );
}
