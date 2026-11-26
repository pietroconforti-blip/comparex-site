import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cities, getOffer, type CityId } from "@/data/catalog";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { cn } from "@/lib/cn";
import { formatEuro } from "@/lib/money";
import { useShortlist } from "@/lib/shortlist";
import { useCity } from "@/lib/use-city";

const NAV_CLASS = "rounded-md px-3 py-2 text-sm font-medium";

function NavLink({
  to,
  search,
  active,
  children,
}: {
  to: "/search" | "/one" | "/dashboard" | "/providers";
  search?: Record<string, string>;
  active: boolean;
  children: string;
}) {
  return (
    <Link
      to={to}
      search={search as never}
      className={cn(NAV_CLASS, active ? "bg-wash text-ink" : "text-muted hover:text-ink")}
    >
      {children}
    </Link>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-5xl px-5", className)}>{children}</div>;
}

export function CityToggle({ city, onChange }: { city: CityId; onChange: (city: CityId) => void }) {
  return (
    <div className="inline-flex rounded-lg bg-wash p-1" role="group" aria-label="City">
      {cities.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={city === item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "h-11 rounded-md px-4 text-sm font-medium transition-colors duration-150",
            city === item.id ? "bg-card text-ink shadow-sm" : "text-muted hover:text-ink",
          )}
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}

function AuthSlot({ block = false }: { block?: boolean }) {
  const { user, isPending } = useCurrentUserState();
  if (isPending) {
    return <span className={cn("inline-block h-11 animate-pulse rounded-md bg-wash", block ? "w-full" : "w-28")} />;
  }
  if (!user) {
    return (
      <Link
        to="/login"
        search={{ from: "/dashboard" }}
        className={cn(
          "inline-flex h-11 items-center justify-center rounded-md border border-line bg-card px-4 text-sm font-medium text-ink",
          block && "w-full",
        )}
      >
        Sign in
      </Link>
    );
  }
  return (
    <div className={cn("flex items-center gap-2", block && "w-full")}>
      <UserButton />
    </div>
  );
}

export function SiteFrame({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (state) => state.location.pathname });
  const hydrate = useShortlist((state) => state.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);
  return (
    <div className="min-h-screen">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="text-lg font-semibold tracking-tight text-navy">
            CompareX
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <NavLink to="/search" search={{ q: "", city: "vienna" }} active={path === "/search"}>
              Compare
            </NavLink>
            <NavLink to="/one" search={{ offer: "" }} active={path === "/one"}>
              CompareX One
            </NavLink>
            <NavLink to="/dashboard" active={path === "/dashboard"}>
              Dashboard
            </NavLink>
            <NavLink to="/providers" active={path === "/providers"}>
              Providers
            </NavLink>
          </nav>
          <div className="hidden md:block">
            <AuthSlot />
          </div>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-md border border-line bg-card md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </Container>
        {open ? (
          <div className="border-t border-line bg-card px-5 py-4 md:hidden">
            <nav className="grid gap-1" aria-label="Mobile">
              <Link to="/search" search={{ q: "", city: "vienna" }} onClick={() => setOpen(false)} className="flex h-11 items-center rounded-md px-3 text-sm font-medium">
                Compare
              </Link>
              <Link to="/one" search={{ offer: "" }} onClick={() => setOpen(false)} className="flex h-11 items-center rounded-md px-3 text-sm font-medium">
                CompareX One
              </Link>
              <Link to="/dashboard" onClick={() => setOpen(false)} className="flex h-11 items-center rounded-md px-3 text-sm font-medium">
                Dashboard
              </Link>
              <Link to="/providers" onClick={() => setOpen(false)} className="flex h-11 items-center rounded-md px-3 text-sm font-medium">
                Providers
              </Link>
            </nav>
            <div className="mt-3">
              <AuthSlot block />
            </div>
          </div>
        ) : null}
      </header>
      <main id="content">{children}</main>
      <ShortlistBar />
      <footer className="border-t border-line">
        <Container className="grid gap-3 py-8 text-sm text-muted sm:grid-cols-[1fr_auto]">
          <p className="max-w-xl">
            CompareX introduces students to providers. The contract is with the provider. CompareX does not sell the
            service and does not take payment for it.
          </p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-ink">
              Privacy
            </Link>
            <Link to="/providers" className="hover:text-ink">
              Provider readiness
            </Link>
          </div>
        </Container>
      </footer>
    </div>
  );
}

function ShortlistBar() {
  const ids = useShortlist((state) => state.ids);
  const remove = useShortlist((state) => state.remove);
  const clear = useShortlist((state) => state.clear);
  const { city } = useCity();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  if (ids.length === 0) return null;
  const picked = ids.map((id) => getOffer(id)).filter((offer) => offer != null);
  const known = picked.filter((offer) => offer.monthlyEur != null);
  const total = known.reduce((sum, offer) => sum + (offer.monthlyEur ?? 0), 0);
  async function save() {
    setPending(true);
    setMessage(null);
    try {
      const { savePackage } = await import("@/lib/one.functions");
      await savePackage({ data: { city, offerIds: ids, name: "Student shortlist" } });
      clear();
      setMessage("Package saved to your dashboard. You still pay each provider. CompareX does not charge you.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign in to save this shortlist.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="sticky bottom-0 z-20 border-t border-line bg-card">
      <Container className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium">
            Shortlist · {picked.length} {picked.length === 1 ? "offer" : "offers"}
            {known.length > 0 ? <span className="tabular-nums"> · cited {formatEuro(total)} / month</span> : null}
          </p>
          <p className="text-xs text-muted">You would pay each provider. CompareX does not charge you.</p>
          {message ? <p className="mt-1 text-xs text-navy">{message}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {picked.slice(0, 3).map((offer) => (
            <button
              key={offer.id}
              type="button"
              onClick={() => remove(offer.id)}
              className="h-11 rounded-md bg-wash px-3 text-sm"
            >
              Remove {offer.provider}
            </button>
          ))}
          <button
            type="button"
            disabled={pending}
            onClick={() => void save()}
            className="h-11 rounded-md bg-navy px-4 text-sm font-medium text-white disabled:opacity-60"
          >
            {pending ? "Saving" : "Save shortlist"}
          </button>
        </div>
      </Container>
    </div>
  );
}
