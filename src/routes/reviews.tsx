import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Star } from "lucide-react";

export const Route = createFileRoute("/reviews")({
  head: () => ({ meta: [{ title: "Customer Reviews — Lassi." }] }),
  component: ReviewsPage,
});

function ReviewsPage() {
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["all-reviews"],
    queryFn: async () => {
      const { data, error } = await fetchApi("/reviews/all");
      if (error) throw new Error(error);
      return data;
    },
  });

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto max-w-5xl px-4 pt-32 pb-24">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-primary">Customer Love</h1>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
            See what our wonderful community has to say about our handcrafted beverages and treats.
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-muted-foreground">Loading reviews...</div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {reviews.map((r: any) => (
              <Card key={r.id} className="p-6 break-inside-avoid shadow-card hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-1 mb-3 text-yellow-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-current' : 'text-muted stroke-current'}`} />
                  ))}
                </div>
                <p className="italic text-foreground/90 leading-relaxed">"{r.comment}"</p>
                
                <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{r.user_id?.name || "Verified Customer"}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(r.createdAt || r.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  {r.item_id && (
                    <div className="flex items-center gap-2">
                      <div className="text-xs font-medium text-primary text-right max-w-[100px] truncate">
                        {r.item_id.name}
                      </div>
                      {r.item_id.image_url && (
                        <div className="h-8 w-8 rounded-full overflow-hidden bg-muted shrink-0">
                          <img src={r.item_id.image_url} alt={r.item_id.name} className="h-full w-full object-cover" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
        
        {!isLoading && reviews.length === 0 && (
          <div className="text-center py-20">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-accent/50 text-primary mb-4">
              <Star className="h-10 w-10" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No reviews yet</h3>
            <p className="text-muted-foreground">Be the first to share your experience with us!</p>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
