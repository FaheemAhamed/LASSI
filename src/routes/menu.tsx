import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ItemCard } from "@/components/ItemCard";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Lock } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { z } from "zod";

const searchSchema = z.object({
  category: z.string().optional(),
});

export const Route = createFileRoute("/menu")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Menu — Lassi." },
      { name: "description", content: "Browse our full range of sweet, fruit, and special lassis." },
    ],
  }),
  component: Menu,
});

function Menu() {
  const search = Route.useSearch();
  const { user } = useAuth();
  const [category, setCategory] = useState<string>(search.category ?? "All");

  const { data: items = [] } = useQuery({
    queryKey: ["items"],
    queryFn: async () => {
      const { data, error } = await fetchApi("/items");
      if (error) throw new Error(error);
      return data;
    },
  });

  const categories = ["All", ...Array.from(new Set(items.map((i: any) => i.category)))];
  const filtered = items.filter((i: any) => {
    if (category !== "All" && i.category !== category) return false;
    return true;
  });

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto max-w-7xl px-4 pt-32 pb-12">
        <div className="mb-10 text-center">
          <h1 className="text-5xl font-bold">Our Menu</h1>
          <p className="mt-3 text-muted-foreground">Handcrafted lassis, freshly blended to order.</p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((c: any) => (
            <Button
              key={c}
              size="sm"
              variant={category === c ? "default" : "outline"}
              onClick={() => setCategory(c)}
            >
              {c}
            </Button>
          ))}
        </div>



        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item: any) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="py-16 text-center text-muted-foreground">No items match your filters.</div>
        )}
      </div>
      <Footer />
    </div>
  );
}
