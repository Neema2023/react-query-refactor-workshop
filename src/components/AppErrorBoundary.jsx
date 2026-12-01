
import { ErrorBoundary } from "react-error-boundary";

function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div
        role="alert"
        className="bg-white shadow-md rounded-lg p-8 max-w-lg text-center"
      >
        <h1 className="text-2xl font-bold text-red-600 mb-3">
          Something went wrong
        </h1>

        <p className="text-gray-600 mb-5">
          {error.message}
        </p>

        <button
          onClick={resetErrorBoundary}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}

export default function AppErrorBoundary({ children }) {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      {children}
    </ErrorBoundary>
  );
}
