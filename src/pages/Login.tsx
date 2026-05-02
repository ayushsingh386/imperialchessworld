import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast({ title: "Missing details", description: "Please enter your email and password." });
      return;
    }
    toast({ title: "Welcome back", description: "Signed in as " + email });
  };

  return (
    <main className="bg-background text-foreground min-h-screen flex flex-col">
      <Nav />
      <section className="flex-1 flex items-center justify-center px-6 pt-32 pb-16">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 sm:p-10 shadow-[0_30px_80px_-50px_hsl(var(--foreground)/0.25)]">
          <p className="eyebrow uppercase">Members</p>
          <h1 className="display-2 mt-2 text-3xl sm:text-4xl text-foreground">Welcome back.</h1>
          <p className="mt-3 text-muted-foreground font-light text-sm">
            Sign in to continue your training.
          </p>
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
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
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full bg-background border border-border rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-foreground text-background px-6 py-3 rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Sign in
            </button>
          </form>
          <p className="mt-6 text-sm text-center text-muted-foreground">
            New here? <Link to="/signup" className="text-link">Create an account</Link>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
};

export default Login;