import { api } from "@/lib/api";
import type { ItemDTO } from "@shared/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function ProductCard({ item }: { item: ItemDTO }) {
  const qc = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: (qty: number) => api.addToCart(item.id, qty),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });

  return (
    <div className="group rounded-xl overflow-hidden border bg-card">
      <div className="aspect-square overflow-hidden">
        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-base">{item.name}</h3>
          <span className="text-foreground/80 font-semibold">${(item.price / 100).toFixed(2)}</span>
        </div>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="inline-flex items-center rounded-full bg-accent text-accent-foreground px-3 py-1 text-xs font-medium">{item.category}</span>
          <button
            onClick={() => mutate(1)}
            disabled={isPending}
            className="inline-flex items-center rounded-md bg-primary text-white px-3 py-2 text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {isPending ? "Adding..." : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
