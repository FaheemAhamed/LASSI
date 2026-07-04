import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ShoppingBag, Package, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Lassi." }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!user) return null;
  if (!isAdmin)
    return (
      <div className="min-h-screen">
        <Header />
        <div className="mx-auto max-w-lg px-4 pt-32 pb-24 text-center">
          <h1 className="text-3xl font-bold">Access denied</h1>
          <p className="mt-2 text-muted-foreground">
            Your account is not an admin. To promote yourself, set your role to <code>admin</code> in the database.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">Your user id: {user._id || (user as any).id}</p>
        </div>
        <Footer />
      </div>
    );

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto max-w-7xl px-4 pt-32 pb-10">
        <h1 className="mb-8 text-4xl font-bold">Admin Dashboard</h1>
        <Tabs defaultValue="orders">
          <TabsList>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="items">Inventory</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>
          <TabsContent value="orders" className="mt-6"><OrdersTab /></TabsContent>
          <TabsContent value="items" className="mt-6"><ItemsTab /></TabsContent>
          <TabsContent value="analytics" className="mt-6"><AnalyticsTab /></TabsContent>
          <TabsContent value="reviews" className="mt-6"><ReviewsTab /></TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
}

function OrdersTab() {
  const qc = useQueryClient();
  const [searchId, setSearchId] = useState("");
  const { data: orders = [] } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data, error } = await fetchApi("/orders");
      if (error) throw new Error(error);
      return data;
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await fetchApi(`/orders/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status })
      });
      if (error) throw new Error(error);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-orders"] }); toast.success("Order updated"); },
    onError: (e: any) => toast.error(e.message),
  });

  const filteredOrders = orders.filter((o: any) => {
    if (!searchId) return true;
    const idStr = (o.orderId || o.id).toLowerCase();
    return idStr.includes(searchId.toLowerCase());
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Input 
          placeholder="Search by Order ID..." 
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          className="max-w-sm"
        />
      </div>
      <div className="space-y-3">
        {filteredOrders.map((o: any) => (
          <Card key={o.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-sm font-mono text-primary font-bold">{o.orderId || o.id}</div>
                <div className="text-sm text-muted-foreground">{new Date(o.createdAt || o.created_at).toLocaleString()}</div>
                <div className="mt-1 font-semibold">{o.customer_name} · {o.customer_phone}</div>
                <div className="text-sm text-muted-foreground">{o.address}</div>
                <div className="mt-2 text-sm">
                  {o.order_items?.map((it: any) => (
                    <div key={it.id || it._id}>{it.quantity}× {it.item_name} — ₹{it.price}</div>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">₹{o.total_price}</div>
                <Badge variant={o.status === "delivered" ? "default" : o.status === "completed" ? "secondary" : o.status === "cancelled" ? "destructive" : "outline"} className="mt-2">
                  {o.status}
                </Badge>
                <Select value={o.status} onValueChange={(v) => {
                  update.mutate({ id: o.id, status: v });
                  if (v === "cancelled" && o.customer_phone) {
                    let phone = o.customer_phone.replace(/\D/g, '');
                    if (phone.length === 10) phone = '91' + phone;
                    else if (phone.length > 10 && !phone.startsWith('91')) phone = '91' + phone.slice(-10);
                    
                    const msg = encodeURIComponent(`Dear ${o.customer_name}, we sincerely apologize but we are unable to fulfill your recent Lassi order (${o.orderId || o.id}). Your order has been cancelled. Please contact us for further assistance.`);
                    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
                  }
                }}>
                  <SelectTrigger className="mt-2 w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        ))}
        {filteredOrders.length === 0 && <div className="p-10 text-center text-muted-foreground">No orders found.</div>}
      </div>
    </div>
  );
}

type ItemForm = {
  id?: string;
  name: string;
  description: string;
  category: string;
  price: string;
  image_url: string;
  availability: "in_stock" | "out_of_stock" | "unavailable";
  featured: boolean;
};

const emptyItem: ItemForm = { name: "", description: "", category: "Lassi", price: "0", image_url: "", availability: "in_stock", featured: false };

function ItemsTab() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<ItemForm | null>(null);
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { data: items = [] } = useQuery({
    queryKey: ["admin-items"],
    queryFn: async () => {
      const { data, error } = await fetchApi("/items");
      if (error) throw new Error(error);
      return data;
    },
  });

  const save = useMutation({
    mutationFn: async (f: ItemForm) => {
      const payload = {
        name: f.name,
        description: f.description || null,
        category: f.category,
        price: Number(f.price),
        image_url: f.image_url || null,
        availability: f.availability,
        featured: f.featured,
      };
      if (f.id) {
        const { error } = await fetchApi(`/items/${f.id}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });
        if (error) throw new Error(error);
      } else {
        const { error } = await fetchApi(`/items`, {
          method: "POST",
          body: JSON.stringify(payload)
        });
        if (error) throw new Error(error);
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-items"] }); toast.success("Saved"); setOpen(false); setEditing(null); },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await fetchApi(`/items/${id}`, { method: "DELETE" });
      if (error) throw new Error(error);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-items"] }); toast.success("Deleted"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const visibleItems = items.filter((i: any) => {
    const cat = (i.category || "").toLowerCase();
    return cat !== "sweet" && cat !== "momos";
  });

  const categories = Array.from(new Set<string>(visibleItems.map((i: any) => i.category || "Uncategorized")));
  const filteredItems = selectedCategory ? visibleItems.filter((i: any) => (i.category || "Uncategorized") === selectedCategory) : [];

  return (
    <div>
      <div className="mb-4 flex justify-between items-center">
        {selectedCategory ? (
           <Button variant="outline" onClick={() => setSelectedCategory(null)}>
             &larr; Back to Categories
           </Button>
        ) : <div />}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditing(emptyItem)}><Plus className="mr-2 h-4 w-4" />Add Item</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing?.id ? "Edit" : "Add"} Item</DialogTitle></DialogHeader>
            {editing && (
              <div className="space-y-3">
                <div><Label>Name</Label><Input className="text-black" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
                <div><Label>Description</Label><Textarea className="text-black" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Category</Label><Input className="text-black" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></div>
                  <div><Label>Price (₹)</Label><Input className="text-black" type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} /></div>
                </div>
                <div><Label>Image URL</Label><Input className="text-black" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} /></div>
                <Button className="w-full mt-4" onClick={() => save.mutate(editing)}>Save</Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {!selectedCategory ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((cat: string) => (
             <Card 
               key={cat} 
               className="p-6 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors"
               onClick={() => setSelectedCategory(cat)}
             >
               <h3 className="font-bold text-lg text-primary">{cat}</h3>
               <p className="text-sm text-muted-foreground mt-2">
                 {visibleItems.filter((i: any) => (i.category || "Uncategorized") === cat).length} items
               </p>
             </Card>
          ))}
          {categories.length === 0 && <div className="text-muted-foreground col-span-full">No categories found.</div>}
        </div>
      ) : (
        <div className="grid gap-3">
          <h2 className="text-xl font-bold mb-2">{selectedCategory} Items</h2>
          {filteredItems.map((i: any) => (
            <Card key={i.id} className="flex items-center gap-4 p-4">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                {i.image_url && <img src={i.image_url} alt={i.name} className="h-full w-full object-cover" />}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{i.name}</div>
                <div className="text-sm text-muted-foreground">{i.category} · ₹{i.price}</div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  variant={i.availability === 'in_stock' ? 'default' : 'secondary'}
                  onClick={() => save.mutate({ ...i, availability: i.availability === 'in_stock' ? 'out_of_stock' : 'in_stock' })}
                >
                  {i.availability === 'in_stock' ? 'In Stock' : 'Out of Stock'}
                </Button>
                <Button 
                  size="sm" 
                  variant={i.featured ? 'default' : 'outline'}
                  onClick={() => save.mutate({ ...i, featured: !i.featured })}
                >
                  {i.featured ? 'Featured' : 'Not Featured'}
                </Button>
              </div>

              <Button size="icon" variant="ghost" onClick={() => { setEditing({ ...i, price: String(i.price), image_url: i.image_url ?? "", description: i.description ?? "" }); setOpen(true); }}>
                <Pencil className="h-4 w-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="icon" variant="ghost">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete this item. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => del.mutate(i.id)}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </Card>
          ))}
          {filteredItems.length === 0 && <div className="text-muted-foreground">No items found in this category.</div>}
        </div>
      )}
    </div>
  );
}

function AnalyticsTab() {
  const [timeFilter, setTimeFilter] = useState<"all" | "day" | "week" | "month">("all");
  const { data: allOrders = [] } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => {
      const { data, error } = await fetchApi("/orders");
      if (error) return [];
      return data;
    },
  });

  const orders = allOrders.filter((o: any) => {
    if (timeFilter === "all") return true;
    const orderDate = new Date(o.createdAt || o.created_at);
    const now = new Date();
    if (timeFilter === "day") {
      return orderDate.toDateString() === now.toDateString();
    }
    if (timeFilter === "week") {
      const diff = now.getTime() - orderDate.getTime();
      return diff <= 7 * 24 * 60 * 60 * 1000;
    }
    if (timeFilter === "month") {
      const diff = now.getTime() - orderDate.getTime();
      return diff <= 30 * 24 * 60 * 60 * 1000;
    }
    return true;
  });

  const totalRev = orders.filter((o: any) => o.status !== "cancelled").reduce((s: any, o: any) => s + Number(o.total_price), 0);
  const popular = new Map<string, number>();
  orders.forEach((o: any) => o.order_items?.forEach((it: any) => popular.set(it.item_name, (popular.get(it.item_name) ?? 0) + it.quantity)));
  const top = [...popular.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Select value={timeFilter} onValueChange={(v: any) => setTimeFilter(v)}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Filter by time" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="day">Today</SelectItem>
            <SelectItem value="week">Last 7 Days</SelectItem>
            <SelectItem value="month">Last 30 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
      <Stat icon={<ShoppingBag />} label="Total Orders" value={String(orders.length)} />
      <Stat icon={<TrendingUp />} label="Revenue" value={`₹${totalRev.toFixed(0)}`} />
      <Stat icon={<Package />} label="Popular Items" value={String(top.length)} />
      <Card className="p-5 md:col-span-3">
        <h3 className="mb-3 font-semibold">Top items</h3>
        {top.map(([name, qty]) => (
          <div key={name} className="flex justify-between border-b border-border py-2 text-sm last:border-0">
            <span>{name}</span><span className="font-semibold">{qty} sold</span>
          </div>
        ))}
        {top.length === 0 && <div className="text-sm text-muted-foreground">No data yet.</div>}
      </Card>
    </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-primary">{icon}</div>
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="text-2xl font-bold">{value}</div>
        </div>
      </div>
    </Card>
  );
}

function ReviewsTab() {
  const qc = useQueryClient();
  const { data: reviews = [] } = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => {
      const { data, error } = await fetchApi("/reviews/admin/all");
      if (error) return [];
      return data;
    },
  });

  const toggle = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await fetchApi(`/reviews/${id}/visibility`, { method: "PUT" });
      if (error) throw new Error(error);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-reviews"] }); toast.success("Visibility updated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      {reviews.map((r: any) => (
        <Card key={r.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-primary">{r.item_id?.name || "Unknown Item"}</div>
            <div className="text-sm font-medium">{r.user_id?.name || r.user_id?.email || "Unknown User"} — {r.rating} ★</div>
            <div className="mt-2 text-sm text-muted-foreground italic">"{r.comment}"</div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Badge variant={r.visible ? "default" : "secondary"}>
              {r.visible ? "Visible" : "Hidden"}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => toggle.mutate(r.id)}>
              {r.visible ? "Hide" : "Show"}
            </Button>
          </div>
        </Card>
      ))}
      {reviews.length === 0 && <div className="p-10 text-center text-muted-foreground">No reviews found.</div>}
    </div>
  );
}
