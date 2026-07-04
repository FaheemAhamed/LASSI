import { Link, useLocation } from "@tanstack/react-router";
import { ShoppingCart, User as UserIcon, Menu, X, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";

export function Header() {
  const { count } = useCart();
  const { user, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const links = [
    { to: "/", label: "Home" },
    { to: "/", hash: "categories", label: "Categories" },
    { to: "/", hash: "featured", label: "Featured" },
    { to: "/menu", label: "Menu" },
    { to: "/reviews", label: "Reviews" },
    { to: "/contact", label: "Contact" },
  ];

  const isActive = (to: string, hash?: string) => {
    if (hash) {
      return location.pathname === to && location.hash === hash;
    }
    return location.pathname === to && !location.hash;
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string, hash?: string) => {
    if (hash && location.pathname === to) {
      e.preventDefault();
      const target = document.getElementById(hash);
      if (target) {
        // @ts-ignore
        if (window.lenis) {
          // @ts-ignore
          window.lenis.scrollTo(target, { duration: 2, offset: -100 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
        window.history.pushState(null, '', `#${hash}`);
      }
    } else {
      setOpen(false);
    }
  };

  return (
    <div className="fixed left-0 right-0 top-4 z-50 flex justify-center px-4">
      <header className="w-full max-w-5xl rounded-[2rem] border border-white/40 bg-[#FFFDF9] shadow-creamy-cloud backdrop-blur-md">
        <div className="mx-auto flex w-full items-center justify-between px-4 md:px-6 py-3">
          {/* Left Actions & Logo */}
          <div className="flex items-center gap-1 md:gap-4">
            <Button variant="ghost" size="icon" onClick={() => window.history.back()} className="text-[#7C7A77] hover:text-primary hover:bg-[#FDF4EE] rounded-full shrink-0" aria-label="Go Back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Link to="/" className="flex items-center">
              <img
                src="/images/LOGO.png"
                alt="Lassi Logo"
                className="h-10 md:h-12 w-auto object-contain"
                loading="lazy"
              />
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                hash={l.hash}
                onClick={(e) => handleNavClick(e, l.to, l.hash)}
                className={`font-fredoka text-base font-semibold tracking-wide transition-smooth hover:text-primary ${isActive(l.to, l.hash) ? "text-primary font-bold" : "text-[#7C7A77]"
                  }`}
              >
                {l.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                className={`font-fredoka text-base font-semibold tracking-wide transition-smooth hover:text-primary ${location.pathname === "/admin" ? "text-primary font-bold" : "text-[#7C7A77]"
                  }`}
              >
                Admin
              </Link>
            )}
          </nav>

          {/* User & Actions */}
          <div className="flex items-center gap-2">
            {user && (
              <Link to="/cart">
                <Button variant="ghost" size="icon" className="relative text-[#7C7A77] hover:text-primary hover:bg-[#FDF4EE] rounded-full">
                  <ShoppingCart className="h-5 w-5" />
                  {count > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-md animate-pulse">
                      {count}
                    </span>
                  )}
                </Button>
              </Link>
            )}
            {user ? (
              <Button
                variant="outline"
                size="sm"
                onClick={signOut}
                className="font-fredoka rounded-full font-semibold px-4 py-2 border border-[#D91017] text-[#D91017] bg-transparent hover:bg-[#D91017] hover:text-[#FFFDF9] transition-colors duration-300"
              >
                Sign out
              </Button>
            ) : (
              <Link to="/auth">
                <Button variant="outline" size="sm" className="gap-2 font-fredoka font-semibold rounded-full border border-[#D91017] text-[#D91017] bg-transparent hover:bg-[#D91017] hover:text-[#FFFDF9] transition-colors duration-300">
                  <UserIcon className="h-4 w-4" /> Login
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="icon" className="md:hidden text-[#7C7A77] hover:text-primary rounded-full" onClick={() => setOpen(!open)}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {open && (
          <div className="border-t border-border/30 md:hidden bg-[#FFFDF9]/95 rounded-b-[2rem] overflow-hidden">
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
              {links.map((l) => (
                <Link
                  key={l.label}
                  to={l.to}
                  hash={l.hash}
                  onClick={(e) => handleNavClick(e, l.to, l.hash)}
                  className={`font-fredoka rounded-xl px-4 py-2.5 text-base font-semibold transition-all ${isActive(l.to, l.hash)
                      ? "text-primary bg-[#FDF4EE]"
                      : "text-[#7C7A77] hover:bg-black/5"
                    }`}
                >
                  {l.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className={`font-fredoka rounded-xl px-4 py-2.5 text-base font-semibold transition-all ${location.pathname === "/admin"
                      ? "text-primary bg-[#FDF4EE]"
                      : "text-[#7C7A77] hover:bg-black/5"
                    }`}
                >
                  Admin
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
