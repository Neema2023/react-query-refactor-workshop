import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCreateProduct } from "../hooks/useCreateProduct";

export default function PageAddProduct() {
  const navigate = useNavigate();
  const location = useLocation();
  const createProductMutation = useCreateProduct();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    thumbnail: "",
  });

  const navItems = [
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

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const newProduct = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      thumbnail: form.thumbnail.trim(),
    };

    createProductMutation.mutate(newProduct, {
      onSuccess: () => {
        navigate("/");
      },
    });
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <section className="max-w-2xl mx-auto">
        {/* Navigation - centered */}
        <nav className="flex flex-wrap items-center justify-center gap-4 text-lg font-bold mb-8">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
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

        <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
          <h1 className="text-2xl font-bold mb-2 text-center">
            Add a New Product
          </h1>

          <p className="text-gray-600 mb-6 text-center">
            Enter the details of the product you want to add.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="title"
                className="block font-medium mb-1 text-gray-800"
              >
                Product Title
              </label>
              <input
                id="title"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter product title"
                required
                className="w-full border border-gray-300 rounded-md p-3 transition
                           focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block font-medium mb-1 text-gray-800"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the product"
                required
                rows="4"
                className="w-full border border-gray-300 rounded-md p-3 transition
                           focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="price"
                className="block font-medium mb-1 text-gray-800"
              >
                Price ($)
              </label>
              <input
                id="price"
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter product price"
                min="0.01"
                step="0.01"
                required
                className="w-full border border-gray-300 rounded-md p-3 transition
                           focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="block font-medium mb-1 text-gray-800"
              >
                Category
              </label>
              <input
                id="category"
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. beauty, fragrances, furniture"
                required
                className="w-full border border-gray-300 rounded-md p-3 transition
                           focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="thumbnail"
                className="block font-medium mb-1 text-gray-800"
              >
                Product Image URL (optional)
              </label>
              <input
                id="thumbnail"
                type="url"
                name="thumbnail"
                value={form.thumbnail}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
                className="w-full border border-gray-300 rounded-md p-3 transition
                           focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
              />
            </div>

            {createProductMutation.isError && (
              <p className="text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
                Could not add product:{" "}
                {createProductMutation.error.message}
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={createProductMutation.isPending}
                className="bg-green-600 text-white px-5 py-3 rounded-lg font-medium shadow-md
                           transition-all duration-200 hover:bg-green-700 hover:shadow-lg
                           hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed
                           disabled:hover:translate-y-0 disabled:hover:shadow-md
                           focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-400"
              >
                {createProductMutation.isPending
                  ? "Adding Product..."
                  : "Add Product"}
              </button>

              <Link
                to="/"
                className="bg-gray-200 text-gray-800 px-5 py-3 rounded-lg font-medium shadow-sm
                           transition-all duration-200 hover:bg-gray-300 hover:shadow-md
                           hover:-translate-y-0.5
                           focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}