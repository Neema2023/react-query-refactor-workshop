import { Link, useLocation } from "react-router-dom";
import InfiniteProductsSection from "../components/InfiniteProductsSection";

export default function PageInfiniteScroll() {
  const location = useLocation();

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

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <section className="max-w-6xl mx-auto">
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
                  focus:outline-none focus:ring-2 focus:ring-offset-2
                  ${isActive ? item.activeColor : item.color}
                  focus:ring-gray-400
                `}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Page heading */}
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold">Infinite Scroll Products</h1>
          <p className="text-gray-600 mt-2">
            Browse products as more items load automatically when you scroll.
          </p>
        </header>

        {/* Infinite scrolling component */}
        <InfiniteProductsSection />
      </section>
    </main>
  );
}