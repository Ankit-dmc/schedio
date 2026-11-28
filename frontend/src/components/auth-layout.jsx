import { Link } from "react-router-dom";
import { ShieldCheck, Sparkles, Users } from "lucide-react";
import { BrandMark } from "./brand";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

const perks = [
  { icon: ShieldCheck, title: "Verified profiles", text: "Colleges vouch for every student project." },
  { icon: Sparkles, title: "AI-explained code", text: "Gemini walkthroughs inside every repo." },
  { icon: Users, title: "Recruiter search", text: "Filter by skill, domain and institute." },
];

export function AuthLayout({ title, description, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="grid flex-1 lg:grid-cols-2">
        <aside className="bg-brand-gradient relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(600px 300px at 20% 10%, rgba(255,255,255,.25), transparent), radial-gradient(500px 260px at 85% 90%, rgba(255,255,255,.16), transparent)",
            }}
          />
          <Link to="/" className="relative flex items-center gap-2.5 text-white">
            <BrandMark size={36} />
            <span className="font-display text-xl font-bold tracking-tight">Schedio</span>
          </Link>
          <div className="relative space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Trusted hiring network</p>
              <h2 className="font-display max-w-md text-4xl font-bold leading-[1.08] tracking-tight text-balance">
                Talent you can verify. Work you can explore.
              </h2>
              <p className="max-w-md text-[15px] leading-relaxed text-white/80">
                Students showcase real projects, colleges endorse them, and recruiters discover proven builders.
              </p>
            </div>
            <ul className="space-y-4">
              {perks.map((p) => (
                <li key={p.title} className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25">
                    <p.icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{p.title}</span>
                    <span className="block text-sm text-white/75">{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-white/60">© {new Date().getFullYear()} Schedio · teamschedio@gmail.com</p>
        </aside>

        <main className="flex flex-col">
          <header className="flex h-16 items-center px-4 sm:px-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark />
              <span className="font-display text-[17px] font-bold tracking-tight">Schedio</span>
            </Link>
          </header>
          <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
            <Card className="w-full max-w-md rounded-2xl border-border/70 shadow-xl shadow-indigo-600/[0.07]">
              <CardHeader className="space-y-1.5 pb-2">
                <CardTitle className="font-display text-[22px]">{title}</CardTitle>
                {description && <CardDescription className="text-[14px] leading-relaxed">{description}</CardDescription>}
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                {children}
                {footer && (
                  <div className="border-t border-border/60 pt-4 text-center text-sm text-muted-foreground">{footer}</div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
