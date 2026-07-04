import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { fetchApi } from "@/lib/api";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart & Checkout — Lassi." }] }),
  component: CartPage,
});

const checkoutSchema = z.object({
  customer_name: z.string().trim().min(1).max(100),
  customer_phone: z.string().trim().min(7).max(20),
  address: z.string().trim().min(5).max(500),
});

function CartPage() {
  const { items, remove, setQty, total, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const placeOrder = async () => {
    if (!user) {
      navigate({ to: "/auth" });
      return;
    }
    const parsed = checkoutSchema.safeParse({ customer_name: name, customer_phone: phone, address });
    if (!parsed.success) {
      toast.error("Please fill in all delivery details correctly.");
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await fetchApi("/orders", {
        method: "POST",
        body: JSON.stringify({
          total_price: total,
          customer_name: name,
          customer_phone: phone,
          address,
          items: items.map((i) => ({
            item_id: i.id,
            item_name: i.name,
            quantity: i.quantity,
            price: i.price,
          }))
        })
      });
      if (error) throw new Error(error);
      
      const order = data;
      const message = `*New Order: ${order.orderId || order._id}*

*Name:* ${order.customer_name}
*Phone:* ${order.customer_phone}

*Items:*
${order.items.map((i: any) => `- ${i.quantity}x ${i.item_name} (₹${i.price})`).join('\n')}

*Total:* ₹${order.total_price.toFixed(2)}

*Delivery Address:*
${order.address}`;

      const waNumber = "9182327043";
      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, "_blank");

      toast.success("Order placed successfully!");
      clear();
      navigate({ to: "/" });
    } catch (e: any) {
      toast.error(e.message || "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto max-w-6xl px-4 pt-32 pb-12">
        <h1 className="mb-8 text-4xl font-bold">Your Cart</h1>
        {items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-16 text-center shadow-card">
            <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 text-2xl font-bold">Cart is empty</h2>
            <p className="mt-2 text-muted-foreground">Add some delicious lassis to get started.</p>
            <Link to="/menu">
              <Button className="mt-6">Browse Menu</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
            <div className="space-y-3">
              {items.map((item) => (
                <Card key={item.id} className="flex items-center gap-4 p-4">
                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                    {item.image_url && <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display text-lg font-bold">{item.name}</h3>
                    <div className="text-sm text-primary font-semibold">₹{item.price}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setQty(item.id, item.quantity - 1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setQty(item.id, item.quantity + 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => remove(item.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </Card>
              ))}
            </div>

            <Card className="h-fit space-y-4 p-6 shadow-card">
              <h2 className="text-xl font-bold">Delivery details</h2>
              {!user && (
                <div className="rounded-lg bg-accent p-3 text-sm">
                  <Link to="/auth" className="font-semibold text-primary hover:underline">Sign in</Link> to place your order.
                </div>
              )}
              <div className="space-y-3">
                <div>
                  <Label>Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
                </div>
                <div>
                  <Label>Address</Label>
                  <Textarea value={address} onChange={(e) => setAddress(e.target.value)} maxLength={500} />
                </div>
              </div>
              <div className="border-t border-border pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">₹{total.toFixed(2)}</span>
                </div>
              </div>
              <Button className="w-full" size="lg" onClick={placeOrder} disabled={submitting}>
                {submitting ? "Placing order..." : "Place Order"}
              </Button>
            </Card>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
