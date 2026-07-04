import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign in — Lassi." }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate({ to: "/" });
  }, [user, navigate]);

  const signIn = async () => {
    setLoading(true);
    try {
      const { data, error } = await fetchApi("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (error) throw new Error(error);
      login(data.token, data.user);
      toast.success("Welcome back!");
      navigate({ to: "/" });
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const signUp = async () => {
    setLoading(true);
    try {
      const { data, error } = await fetchApi("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, full_name: name }),
      });
      if (error) throw new Error(error);
      login(data.token, data.user);
      toast.success("Account created! You're signed in.");
      navigate({ to: "/" });
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Column: Image (Hidden on small screens) */}
      <div className="hidden md:block md:w-1/2 lg:w-3/5 relative overflow-hidden bg-muted">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-[2000ms] hover:scale-105"
          style={{ backgroundImage: "url('/images/SIGN-LASSI.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-black/20 to-black/10 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-90" />
        <div className="absolute inset-0 ring-1 ring-inset ring-white/10" />
        
        <div className="absolute bottom-12 left-12 right-12 z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md px-4 py-1.5 text-xs font-semibold tracking-wide text-white mb-4 border border-white/20 shadow-lg">
            Welcome to Lassi
          </div>
          <h2 className="text-4xl lg:text-5xl font-display font-bold text-white mb-3 leading-tight drop-shadow-xl">
            Sip the authentic taste of tradition.
          </h2>
          <p className="text-white/80 font-medium text-base lg:text-lg max-w-lg drop-shadow">
            Sign in to explore our rich, creamy, and handcrafted beverages made from the finest natural ingredients.
          </p>
        </div>
      </div>

      {/* Right Column: Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background">
        <Card className="w-full max-w-md p-8 shadow-card border-border/50">
          <h1 className="mb-2 text-center text-3xl font-bold">Welcome</h1>
          <p className="mb-6 text-center text-sm text-muted-foreground">Sign in or create an account to order.</p>
          <Tabs defaultValue="signin">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Register</TabsTrigger>
            </TabsList>
            <TabsContent value="signin" className="space-y-4 pt-4">
              <div>
                <Label>Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <Label>Password</Label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <Button className="w-full mt-2" onClick={signIn} disabled={loading}>{loading ? "..." : "Sign in"}</Button>
            </TabsContent>
            <TabsContent value="signup" className="space-y-4 pt-4">
              <div>
                <Label>Full name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <Label>Password (min 6 chars)</Label>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} />
              </div>
              <Button className="w-full mt-2" onClick={signUp} disabled={loading}>{loading ? "..." : "Create account"}</Button>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
