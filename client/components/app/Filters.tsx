import { useEffect, useMemo, useState } from "react";

export interface FiltersState {
  q: string;
  categories: string[];
  price: [number, number];
}

export function Filters({
  availableCategories,
  minPrice,
  maxPrice,
  value,
  onChange,
}: {
  availableCategories: string[];
  minPrice: number;
  maxPrice: number;
  value: FiltersState;
  onChange: (next: FiltersState) => void;
}) {
  const [q, setQ] = useState<string>(value.q);
  const [categories, setCategories] = useState<string[]>(value.categories);
  const [min, setMin] = useState<number>(value.price[0]);
  const [max, setMax] = useState<number>(value.price[1]);

  useEffect(() => {
    const timeout = setTimeout(() => onChange({ q, categories, price: [min, max] }), 200);
    return () => clearTimeout(timeout);
  }, [q, categories, min, max]);

  const priceMarks = useMemo(() => [minPrice, maxPrice], [minPrice, maxPrice]);

  return (
    <aside className="w-full md:w-64 shrink-0 space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Search</label>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products..."
          className="w-full rounded-md border px-3 py-2 bg-white placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium">Price</label>
          <span className="text-xs text-muted-foreground">${(min / 100).toFixed(0)} - ${(max / 100).toFixed(0)}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input type="number" value={min} min={priceMarks[0]} max={max} onChange={(e) => setMin(Number(e.target.value))} className="w-full rounded-md border px-2 py-2" />
          <input type="number" value={max} min={min} max={priceMarks[1]} onChange={(e) => setMax(Number(e.target.value))} className="w-full rounded-md border px-2 py-2" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-2">Categories</label>
        <div className="flex flex-wrap gap-2">
          {availableCategories.map((c) => {
            const active = categories.includes(c);
            return (
              <button
                key={c}
                onClick={() =>
                  setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))
                }
                className={`${active ? "bg-foreground text-white" : "bg-accent text-accent-foreground"} rounded-full px-3 py-1 text-xs font-medium`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
