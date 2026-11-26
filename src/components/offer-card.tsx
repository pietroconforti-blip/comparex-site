import { Link } from "@tanstack/react-router";
import type { Offer } from "@/data/catalog";
import { mobileProvider } from "@/data/providers";
import { formatEuro } from "@/lib/money";
import { useShortlist } from "@/lib/shortlist";

export function OfferCard({ offer }: { offer: Offer }) {
  const ids = useShortlist((state) => state.ids);
  const add = useShortlist((state) => state.add);
  const saved = ids.includes(offer.id);
  const readiness = offer.category === "mobile" ? mobileProvider(offer.provider) : null;
  return (
    <article className="flex h-full flex-col rounded-xl border border-line bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{offer.provider}</p>
          <h3 className="mt-1 text-lg">{offer.name}</h3>
        </div>
        <p className="shrink-0 text-right text-sm font-medium tabular-nums text-navy">
          {offer.monthlyEur == null ? "See provider" : formatEuro(offer.monthlyEur)}
          {offer.monthlyEur != null ? <span className="block text-xs font-normal text-muted">/ month</span> : null}
        </p>
      </div>
      <p className="mt-3 flex-1 text-sm text-muted">{offer.summary}</p>
      {readiness ? (
        <p className="mt-3 text-xs text-muted">You can prepare a CompareX draft. It is not sent to {offer.provider}.</p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {readiness ? (
          <Link
            to="/one"
            search={{ offer: offer.id }}
            className="inline-flex h-11 items-center rounded-md bg-navy px-4 text-sm font-medium text-white"
          >
            Select tariff
          </Link>
        ) : null}
        <Link
          to="/offers/$id"
          params={{ id: offer.id }}
          className={
            readiness
              ? "inline-flex h-11 items-center rounded-md border border-line px-4 text-sm font-medium"
              : "inline-flex h-11 items-center rounded-md bg-navy px-4 text-sm font-medium text-white"
          }
        >
          {readiness ? "Details" : "View offer"}
        </Link>
        <button
          type="button"
          onClick={() => add(offer.id)}
          disabled={saved}
          className="inline-flex h-11 items-center rounded-md border border-line px-4 text-sm font-medium disabled:opacity-60"
        >
          {saved ? "On shortlist" : "Add to shortlist"}
        </button>
      </div>
    </article>
  );
}
