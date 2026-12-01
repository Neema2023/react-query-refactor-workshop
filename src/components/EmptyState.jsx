export default function EmptyState({
  title = "No products found",
  message = "Try changing your search or category.",
}) {
  return (
    <div className="bg-white border rounded-lg p-8 text-center">
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <p className="text-gray-600">{message}</p>
    </div>
  );
}