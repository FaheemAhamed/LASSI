import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Twitter, Phone, Mail, MapPin, Clock } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative mt-12 border-t border-white/20 py-12 text-sm text-white z-10 shadow-2xl overflow-hidden">
      {/* Background Image with Black Tint */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-60"
        style={{ backgroundImage: "url('/images/LASSI-PAGE BANNER.png')" }}
      />
      <div className="absolute inset-0 bg-black/85 z-0 pointer-events-none" />
      
      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-6 mb-8 pt-8">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <div className="font-display text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-xl shadow-lg border border-white/20 relative group">
                <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></div>
                <img src="/images/LOGO.png" alt="The Lassi Day Logo" className="h-9 w-auto object-contain relative z-10" />
              </div>
              <span className="drop-shadow-sm">The Lassi Day<span className="text-primary">.</span></span>
            </div>
            <div>
              <span className="inline-block px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full text-xs font-semibold mb-3 tracking-wide">
                100% Authentic Taste
              </span>
              <p className="text-white/80 leading-relaxed max-w-xs text-sm font-medium">
                Handcrafted, rich, and creamy lassis blended daily with fresh organic fruit and lots of love. Taste the tradition in every sip.
              </p>
            </div>
            <div className="flex gap-4 pt-2">
              <a href="#" className="h-8 w-8 flex items-center justify-center rounded-full bg-white/10 border border-white/20 hover:bg-primary hover:border-primary hover:text-white hover:-translate-y-1 transition-all duration-300 shadow-lg">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" className="h-8 w-8 flex items-center justify-center rounded-full bg-white/10 border border-white/20 hover:bg-primary hover:border-primary hover:text-white hover:-translate-y-1 transition-all duration-300 shadow-lg">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" className="h-8 w-8 flex items-center justify-center rounded-full bg-white/10 border border-white/20 hover:bg-primary hover:border-primary hover:text-white hover:-translate-y-1 transition-all duration-300 shadow-lg">
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs border-b border-primary/50 pb-1.5 inline-block">Explore</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-white/70 hover:text-primary transition-colors duration-200 text-sm flex items-center gap-2 group"><span className="w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-2"></span> Home</Link>
              </li>
              <li>
                <Link to="/menu" className="text-white/70 hover:text-primary transition-colors duration-200 text-sm flex items-center gap-2 group"><span className="w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-2"></span> Our Menu</Link>
              </li>
              <li>
                <Link to="/contact" className="text-white/70 hover:text-primary transition-colors duration-200 text-sm flex items-center gap-2 group"><span className="w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-2"></span> Contact Us</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs border-b border-primary/50 pb-1.5 inline-block">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3 text-white/70 hover:text-white transition-colors">
                <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Phone className="h-3.5 w-3.5 text-primary" />
                </div>
                <span>+91 8333930088</span>
              </li>
              <li className="flex items-center gap-3 text-white/70 hover:text-white transition-colors">
                <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Mail className="h-3.5 w-3.5 text-primary" />
                </div>
                <span>hello@thelassiday.com</span>
              </li>
              <li className="flex items-start gap-3 text-white/70 hover:text-white transition-colors">
                <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                </div>
                <span className="leading-snug">
                  Door 12-9-4/1, W-10,<br/>Sree Anjaniya Nilayam Shopping Complex,<br/>Prakash Nagar, Narasaraopet Locality,<br/>Narasaraopet
                </span>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div className="space-y-4">
            <h4 className="text-white font-bold uppercase tracking-wider text-xs border-b border-primary/50 pb-1.5 inline-block">Opening Hours</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3 items-center">
                <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
                  <Clock className="h-3.5 w-3.5 text-white/80" />
                </div>
                <div>
                  <p className="font-semibold text-white">Mon - Sat</p>
                  <p className="text-white/60 text-xs">10:00 AM - 10:00 PM</p>
                </div>
              </li>
              <li className="flex gap-3 items-center">
                <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
                  <Clock className="h-3.5 w-3.5 text-white/80" />
                </div>
                <div>
                  <p className="font-semibold text-white">Sunday</p>
                  <p className="text-white/60 text-xs">12:00 PM - 09:00 PM</p>
                </div>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="border-t border-white/10 pt-6 pb-2 flex justify-center items-center text-xs text-white/50">
          <p>© {new Date().getFullYear()} The Lassi Day. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
