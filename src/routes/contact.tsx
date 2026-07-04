import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { fetchApi } from "@/lib/api";
import { toast } from "sonner";
import { z } from "zod";
import { Mail, Phone, MapPin } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — Lassi." }] }),
  component: Contact,
});

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(1).max(2000),
});

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error("Please fill in all fields correctly.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await fetchApi("/contact", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      if (error) throw new Error(error);
      toast.success("Message sent! We'll reply soon.");
      setForm({ name: "", email: "", message: "" });
    } catch (err: any) {
      toast.error(err.message || "Failed to send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto max-w-5xl px-4 pt-32 pb-16">
        <div className="mb-10 text-center">
          <h1 className="text-5xl font-bold">Get in touch</h1>
          <p className="mt-3 text-muted-foreground">Questions, feedback, or bulk orders? We'd love to hear from you.</p>
        </div>
        <div className="grid gap-8 md:grid-cols-[1fr_1.5fr]">
          <div className="space-y-4">
            <Info icon={<Mail className="h-5 w-5" />} title="Email" text="hello@thelassiday.com" />
            <Info icon={<Phone className="h-5 w-5" />} title="Phone" text="+91 8333930088" />
            <Info icon={<MapPin className="h-5 w-5" />} title="Address" text="Door 12-9-4/1, W-10, Sree Anjaniya Nilayam Shopping Complex, Prakash Nagar, Narasaraopet Locality, Narasaraopet" />
          </div>
          <Card className="space-y-4 p-6 shadow-card">
            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} />
            </div>
            <div>
              <Label>Message</Label>
              <Textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} maxLength={2000} />
            </div>
            <Button className="w-full" onClick={submit} disabled={loading}>
              {loading ? "Sending..." : "Send message"}
            </Button>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function Info({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <Card className="flex items-center gap-4 p-5 shadow-card">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">{icon}</div>
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-sm text-muted-foreground">{text}</div>
      </div>
    </Card>
  );
}
