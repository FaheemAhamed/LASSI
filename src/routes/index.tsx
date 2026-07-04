import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Leaf, Award } from "lucide-react";
import heroImg from "@/assets/hero-lassi.jpg";
import { ItemCard } from "@/components/ItemCard";

const categoryMeta: Record<string, { image: string; tag: string; span: string; desc: string }> = {
  "Lassi": {
    image: "/images/lassi.png",
    tag: "Signature",
    span: "md:col-span-2 md:row-span-2 min-h-[320px] md:min-h-full",
    desc: "Our legendary thick and creamy sweet blends handcrafted with love."
  },
  "Mojito": {
    image: "/images/mojito.png",
    tag: "Refreshing",
    span: "md:col-span-1 md:row-span-1 min-h-[220px]",
    desc: "Zesty, bubbly, and ice-cold chillers."
  },
  "Ice Cream Shake": {
    image: "/images/ice_cream_shake.png",
    tag: "Indulgent",
    span: "md:col-span-1 md:row-span-1 min-h-[220px]",
    desc: "Rich shakes loaded with premium ice cream."
  },
  "Appetizers": {
    image: "/images/appetizers.png",
    tag: "Crispy",
    span: "md:col-span-3 md:row-span-1 min-h-[220px]",
    desc: "Golden fries and delicious bites perfect for sharing."
  }
};

const bentoOrder = ["Lassi", "Mojito", "Ice Cream Shake", "Appetizers"];

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { data: featured } = useQuery({
    queryKey: ["featured-items"],
    queryFn: async () => {
      const { data, error } = await fetchApi("/items?featured=true");
      if (error) throw new Error(error);
      return data.slice(0, 4);
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await fetchApi("/items/categories");
      if (error) throw new Error(error);
      return Array.from(new Set((data ?? []).map((i: any) => i.category)));
    },
  });

  const sortedCategories = (categories ?? []).slice().sort((a: any, b: any) => {
    const indexA = bentoOrder.indexOf(a);
    const indexB = bentoOrder.indexOf(b);
    if (indexA === -1 && indexB === -1) return 0;
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden min-h-screen flex items-center pt-20 pb-12">
        <img
          src="/images/LASSI-BANNER.png"
          alt="Lassi Banner"
          className="absolute inset-0 h-full w-full object-cover -z-10"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/70 -z-10" />
        <div className="relative z-10 mx-auto w-full grid max-w-7xl gap-8 px-4 md:grid-cols-2 md:items-center text-white">
          <div className="space-y-6 text-center md:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/80 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Freshly blended, daily
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight">
              Sip the taste of{" "}
              <span className="text-primary">tradition.</span>
            </h1>
            <p className="max-w-lg mx-auto md:mx-0 text-base sm:text-lg text-white/90 font-medium drop-shadow-md">
              Creamy, cooling, unforgettable. Handcrafted lassis from mango to rose kesar — made with real fruit and love.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <Link to="/menu" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto gap-2 shadow-glow border-none bg-primary hover:bg-primary/90 text-primary-foreground">
                  Order Now <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/menu" className="w-full sm:w-auto">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto bg-white/20 hover:bg-white/30 text-white border-white/50 backdrop-blur-md">View Menu</Button>
              </Link>
            </div>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 sm:gap-8 pt-4">
              <Stat icon={<Leaf className="h-5 w-5" />} label="100% Natural" />
              <Stat icon={<Award className="h-5 w-5" />} label="Award-winning" />
              <Stat icon={<Sparkles className="h-5 w-5" />} label="Fresh Daily" />
            </div>
          </div>
          <div className="relative flex justify-center md:justify-end w-full mt-10 md:mt-0">
            <div className="absolute inset-0 -m-6 rounded-3xl gradient-hero opacity-20 blur-3xl max-w-[350px] mx-auto md:ml-auto" />
            <img
              src="/images/LOGO.png"
              alt="Hero Card"
              width={270}
              height={270}
              className="relative rounded-full shadow-glow aspect-square object-cover transition-all duration-700 hover:scale-110 hover:rotate-6 hover:shadow-2xl hover:shadow-primary/50 cursor-pointer w-48 sm:w-64 md:w-[270px]"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Page Background Wrapper */}
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-fixed"
          style={{ backgroundImage: "url('/images/LASSI-PAGE BANNER.png')" }}
        />
        <div className="absolute inset-0 bg-background/85 backdrop-blur-md z-0" />

        <div className="relative z-10">
          {/* Categories Bento Grid */}
          <section id="categories" className="py-20">
            <div className="mx-auto max-w-7xl px-4">
              <div className="text-center mb-12">
                <span className="text-primary font-semibold tracking-wider uppercase text-sm">Delicious Variety</span>
                <h2 className="text-4xl md:text-5xl font-bold mt-2 font-display">Explore Our Categories</h2>
                <p className="text-muted-foreground mt-3 max-w-md mx-auto">Discover our handcrafted beverages and mouth-watering bites made fresh daily.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-auto md:auto-rows-[220px]">
                {sortedCategories.map((cat) => {
                  const meta = categoryMeta[cat as string] || {
                    image: "/images/lassi.png",
                    tag: "Explore",
                    span: "md:col-span-1 md:row-span-1 min-h-[220px]",
                    desc: "Explore our delicious range."
                  };
                  return (
                    <Link
                      key={cat as string}
                      to="/menu"
                      search={{ category: cat as string }}
                      className={`group relative overflow-hidden rounded-[2rem] border border-white/10 shadow-lg transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:border-primary/30 flex flex-col justify-end p-6 ${meta.span}`}
                    >
                      {/* Image Background */}
                      <img
                        src={meta.image}
                        alt={cat as string}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                        loading="lazy"
                      />

                      {/* Dark overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 transition-opacity duration-300 group-hover:opacity-95" />

                      {/* Top Tag */}
                      <div className="absolute top-4 left-4 z-10 rounded-full bg-primary/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm shadow-md">
                        {meta.tag}
                      </div>

                      {/* Content */}
                      <div className="relative z-10 w-full text-left text-white translate-y-2 transition-transform duration-300 ease-out group-hover:translate-y-0">
                        <h3 className="font-display text-2xl font-bold tracking-tight mb-1 group-hover:text-primary transition-colors">
                          {cat as string}
                        </h3>
                        <p className="text-white/80 text-xs font-light leading-relaxed max-w-md md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 line-clamp-2">
                          {meta.desc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Featured */}
          <section id="featured" className="py-16">
            <div className="mx-auto max-w-7xl px-4">
              <div className="mb-8 flex items-end justify-between">
                <div>
                  <h2 className="text-4xl font-bold">Featured Lassis</h2>
                  <p className="mt-2 text-foreground/80">Our most-loved flavors, freshly blended.</p>
                </div>
                <Link to="/menu" className="hidden text-sm font-semibold text-primary hover:underline md:block">
                  See all →
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {(featured ?? []).map((item: any) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          </section>

          <Footer />
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
      <span className="text-primary">{icon}</span> {label}
    </div>
  );
}
