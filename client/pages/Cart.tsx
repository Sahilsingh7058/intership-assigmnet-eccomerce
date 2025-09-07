import { api } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function Cart() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["cart"], queryFn: api.getCart });
  const update = useMutation({
    mutationFn: ({ itemId, qty }: { itemId: string; qty: number }) => api.updateCart(itemId, qty),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
  const remove = useMutation({
    mutationFn: ({ itemId }: { itemId: string }) => api.removeFromCart(itemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });

  const lines = data?.cart?.lines ?? [];
  const items = data?.cart?.items ?? [];
  const merged = lines
    .map((l) => ({ ...l, item: items.find((i) => i.id === l.itemId)! }))
    .filter((x) => !!x.item);
  const subtotal = merged.reduce((sum, l) => sum + l.item.price * l.qty, 0);

  if (isLoading) return <div className="container mx-auto px-4 py-10">Loading cart...</div>;

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold">Your Cart</h1>
      {merged.length === 0 ? (
        <p className="mt-6 text-muted-foreground">Your cart is empty.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {merged.map((l) => (
              <div key={l.itemId} className="flex items-center gap-4 p-4 border rounded-xl">
                <img src={l.item.imageUrl} alt={l.item.name} className="w-24 h-24 rounded-lg object-cover" />
                <div className="flex-1">
                  <h3 className="font-semibold">{l.item.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-1">{l.item.description}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      value={l.qty}
                      onChange={(e) => update.mutate({ itemId: l.itemId, qty: Number(e.target.value) })}
                      className="w-20 rounded-md border px-2 py-1"
                    />
                    <button onClick={() => remove.mutate({ itemId: l.itemId })} className="text-destructive underline text-sm">
                      Remove
                    </button>
                  </div>
                </div>
                <div className="font-semibold">${((l.item.price * l.qty) / 100).toFixed(2)}</div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="border rounded-xl p-6 sticky top-28">
              <h2 className="text-lg font-semibold">Order Summary</h2>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>Subtotal</span>
                  <span>${(subtotal / 100).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Shipping</span>
                  <span className="text-muted-foreground">Calculated at checkout</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between font-semibold">
                <span>Total</span>
                <span>${(subtotal / 100).toFixed(2)}</span>
              </div>
              <button className="mt-6 w-full rounded-md bg-primary text-white px-4 py-2 font-semibold hover:opacity-90">
                Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
