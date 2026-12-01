export default function ErrorState({
  message = "Something went wrong.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-lg text-center"
    >
      <h2 className="text-xl font-bold mb-2">
        Unable to load data
      </h2>

      <p className="mb-4">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
      >
        Try Again
      </button>
    </div>
  );
}