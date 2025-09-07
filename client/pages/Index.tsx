import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ProductCard } from "@/components/app/ProductCard";
import { Filters, FiltersState } from "@/components/app/Filters";

export default function Index() {
  const { data: categoriesData } = useQuery({ queryKey: ["categories"], queryFn: api.categories });
  const [filters, setFilters] = useState<FiltersState>({ q: "", categories: [], price: [0, 20000] });
  const { data, isLoading } = useQuery({
    queryKey: ["items", filters],
    queryFn: () =>
      api.items({ q: filters.q, category: filters.categories, priceMin: filters.price[0], priceMax: filters.price[1] }),
  });

  useEffect(() => {
    // ensure sensible defaults when categories load
    if (categoriesData && filters.categories.length === 0) setFilters((f) => ({ ...f }));
  }, [categoriesData]);

  const minPrice = 0;
  const maxPrice = 20000;
  const cats = categoriesData?.categories ?? [];

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(600px_300px_at_100%_-10%,hsl(var(--primary)/.25),transparent)]" />
        <div className="container mx-auto px-4 pt-16 pb-12">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                Elevate your everyday with thoughtfully designed essentials
              </h1>
              <p className="mt-4 text-lg text-muted-foreground max-w-prose">
                Discover apparel, footwear and accessories crafted for comfort and built to last.
              </p>
              <a href="#shop" className="mt-6 inline-flex items-center rounded-md bg-primary text-white px-5 py-3 font-semibold hover:opacity-90">
                Shop bestsellers
              </a>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-xl ring-1 ring-black/5">
                <img
                  src="https://images.unsplash.com/photo-1503342217505-b0a15cf70489?q=80&w=1600&auto=format&fit=crop"
                  alt="Hero"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="shop" className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          <Filters
            availableCategories={cats}
            minPrice={minPrice}
            maxPrice={maxPrice}
            value={filters}
            onChange={setFilters}
          />

          <div className="flex-1">
            {isLoading ? (
              <div className="py-10 text-muted-foreground">Loading products...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {data?.items?.map((item) => (
                  <ProductCard key={item.id} item={item} />
                ))}
                {data && data.items.length === 0 && (
                  <p className="text-muted-foreground">No products found. Try adjusting filters.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
