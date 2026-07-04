import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "@tanstack/react-router";

type Item = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  price: number;
  image_url: string | null;
  availability: "in_stock" | "out_of_stock" | "unavailable";
};

export function ItemCard({ item }: { item: Item }) {
  const { add } = useCart();
  const { user } = useAuth();
  const [showReview, setShowReview] = useState(false);
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const { data: reviews } = useQuery({
    queryKey: ["reviews", item.id],
    queryFn: async () => {
      const { data, error } = await fetchApi(`/reviews/${item.id}`);
      if (error) return [];
      return data ?? [];
    },
  });
  const avg = reviews && reviews.length > 0 ? reviews.reduce((s: any, r: any) => s + r.rating, 0) / reviews.length : 0;

  const available = item.availability === "in_stock";

  return (
    <Card className="group overflow-hidden border-border bg-card p-0 shadow-card transition-smooth hover:-translate-y-1 hover:shadow-glow">
      <div className="relative aspect-square overflow-hidden bg-muted">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-smooth group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">🥛</div>
        )}
        <Badge className="absolute left-3 top-3" variant="secondary">{item.category}</Badge>
        {!available && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
            <Badge variant="destructive">
              {item.availability === "out_of_stock" ? "Out of Stock" : "Unavailable"}
            </Badge>
          </div>
        )}
      </div>
      <div className="space-y-3 p-5">
        <div>
          <h3 className="font-display text-xl font-bold">{item.name}</h3>
          {item.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>}
        </div>
        {reviews && reviews.length > 0 && (
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="font-semibold">{avg.toFixed(1)}</span>
            <span className="text-muted-foreground">({reviews.length})</span>
          </div>
        )}
        <div className="flex items-center justify-between pt-2">
          <div className="text-2xl font-bold text-primary">₹{item.price}</div>
          <Button
            size="sm"
            disabled={!available}
            onClick={() => {
              if (!user) {
                setShowLoginDialog(true);
                return;
              }
              add({ id: item.id, name: item.name, price: Number(item.price), image_url: item.image_url });
              toast.success(`${item.name} added to cart`);
            }}
          >
            Add
          </Button>
        </div>
        {user && (
          <button
            onClick={() => setShowReview((s) => !s)}
            className="text-xs font-medium text-muted-foreground hover:text-primary"
          >
            {showReview ? "Cancel" : "Write a review"}
          </button>
        )}
        {showReview && user && <ReviewForm itemId={item.id} onDone={() => setShowReview(false)} />}
      </div>
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign in required</DialogTitle>
            <DialogDescription>
              You need to be signed in to order items. <Link to="/auth" className="text-primary font-semibold hover:underline">Click here to sign in</Link>.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function ReviewForm({ itemId, onDone }: { itemId: string; onDone: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: async () => {
      const { error } = await fetchApi("/reviews", {
        method: "POST",
        body: JSON.stringify({ item_id: itemId, rating, comment })
      });
      if (error) throw new Error(error);
    },
    onSuccess: () => {
      toast.success("Review submitted");
      qc.invalidateQueries({ queryKey: ["reviews", itemId] });
      onDone();
    },
    onError: (e: any) => toast.error(e.message || "Failed to submit review"),
  });
  return (
    <div className="space-y-2 rounded-lg border border-border bg-secondary/40 p-3">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} onClick={() => setRating(n)}>
            <Star className={`h-5 w-5 ${n <= rating ? "fill-primary text-primary" : "text-muted-foreground"}`} />
          </button>
        ))}
      </div>
      <Textarea placeholder="Share your thoughts..." value={comment} onChange={(e) => setComment(e.target.value)} className="min-h-16" maxLength={500} />
      <Button size="sm" className="w-full" onClick={() => mut.mutate()} disabled={mut.isPending}>
        Submit
      </Button>
    </div>
  );
}
