
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { useProductsById } from "../hooks/useProductsById";
import { useUpdateProduct } from "../hooks/useUpdateProduct";
import LoadingPage from "./LoadingPage";

export default function PageDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { status, data, error } = useProductsById([id]);
  const updateMutation = useUpdateProduct();

  const product = data?.[0];

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(null);

  function startEditing() {
    setForm({
      title: product.title,
      description: product.description,
      price: product.price,
    });

    setIsEditing(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "price" ? value : value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    updateMutation.mutate(
      {
        id,
        product: {
          ...form,
          price: Number(form.price),
        },
      },
      {
        onSuccess: () => {
          setIsEditing(false);
        },
      }
    );
  }

  if (status === "loading") {
    return (
      <LoadingPage>
        Please wait while we fetch the data.
      </LoadingPage>
    );
  }

  if (status === "error") {
    return <p className="p-6 text-red-600">Error: {error?.message}</p>;
  }

  if (!product) {
    return <p className="p-6">Product not found.</p>;
  }

  return (
    <main className="p-4 min-h-screen bg-gray-50">
      <section className="max-w-4xl mx-auto bg-white rounded-lg shadow p-6">
        {isEditing ? (
          <>
            <h1 className="text-2xl font-bold mb-5">
              Edit Product
            </h1>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-medium mb-1">
                  Product Title
                </label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-md p-3"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows="4"
                  className="w-full border rounded-md p-3"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">
                  Price ($)
                </label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full border rounded-md p-3"
                />
              </div>

              {updateMutation.isError && (
                <p role="alert" className="text-red-600">
                  Update failed: {updateMutation.error.message}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="bg-green-600 text-white px-5 py-2 rounded-md disabled:opacity-50"
                >
                  {updateMutation.isPending
                    ? "Saving..."
                    : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="bg-gray-200 px-5 py-2 rounded-md"
                >
                  Cancel
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-center mb-4">
              {product.title}
            </h1>

            {product.images?.length > 0 && (
              <div className="flex justify-center mb-5">
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="max-h-96 object-contain rounded-md"
                />
              </div>
            )}

            <p className="text-gray-600 text-center mb-4">
              {product.description}
            </p>

            <div className="flex justify-between items-center mt-4">
              <p className="font-semibold">{product.category}</p>
              <p className="text-lg font-bold text-green-600">
                Price: ${product.price}
              </p>
            </div>

            <div className="flex justify-between text-gray-500 mt-4">
              <p>Rating: {product.rating}</p>
              <p>{product.stock} in stock</p>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <button
                type="button"
                onClick={startEditing}
                className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700"
              >
                Edit Product
              </button>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="bg-green-600 text-white px-5 py-2 rounded-md hover:bg-green-700"
              >
                Return to Products
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
