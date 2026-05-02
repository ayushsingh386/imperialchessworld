import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 6) {
      toast({ title: "Check your details", description: "Name, email and a 6+ char password are required." });
      return;
    }
    toast({ title: "Account created", description: "Welcome to Imperial Chess World, " + name + "!" });
  };

  return (
    <main className="bg-background text-foreground min-h-screen flex flex-col">
      <Nav />
      <section className="flex-1 flex items-center justify-center px-6 pt-32 pb-16">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 sm:p-10 shadow-[0_30px_80px_-50px_hsl(var(--foreground)/0.25)]">
          <p className="eyebrow uppercase">Join us</p>
          <h1 className="display-2 mt-2 text-3xl sm:text-4xl text-foreground">Create your account.</h1>
          <p className="mt-3 text-muted-foreground font-light text-sm">
            Start with a free trial lesson — no card required.
          </p>
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Full name</label>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 w-full bg-background border border-border rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Magnus Carlsen"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Email</label>
              <input
                type="email"
                required
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full bg-background border border-border rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider text-muted-foreground">Password</label>
              <input
                type="password"
                required
                minLength={6}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full bg-background border border-border rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="At least 6 characters"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-cta-gradient text-white px-6 py-3 rounded-full text-sm font-semibold shadow-[0_10px_30px_-10px_hsl(var(--brand-coral)/0.6)] hover:opacity-95 transition-opacity"
            >
              Create account
            </button>
          </form>
          <p className="mt-6 text-sm text-center text-muted-foreground">
            Already a member? <Link to="/login" className="text-link">Sign in</Link>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
};

export default Signup;