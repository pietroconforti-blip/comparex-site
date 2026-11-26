import { Link, createFileRoute } from "@tanstack/react-router";
import { Container } from "@/components/shell";
import { getOffer } from "@/data/catalog";
import { mobileProvider } from "@/data/providers";
import { formatEuro } from "@/lib/money";
import { useShortlist } from "@/lib/shortlist";

export const Route = createFileRoute("/offers/$id")({
  component: OfferPage,
});

function OfferPage() {
  const { id } = Route.useParams();
  const offer = getOffer(id);
  const add = useShortlist((state) => state.add);
  const saved = useShortlist((state) => state.ids.includes(id));
  if (!offer) {
    return (
      <Container className="py-16">
        <h1 className="text-3xl">Offer not found</h1>
        <Link to="/search" search={{ q: "", city: "vienna" }} className="mt-4 inline-block text-navy">
          Back to results
        </Link>
      </Container>
    );
  }
  const readiness = offer.category === "mobile" ? mobileProvider(offer.provider) : null;
  const oneReady = readiness != null;
  return (
    <Container className="py-8 sm:py-12">
      <p className="text-sm font-medium uppercase tracking-wide text-muted">{offer.provider}</p>
      <h1 className="mt-2 text-3xl sm:text-4xl">{offer.name}</h1>
      <p className="mt-3 max-w-2xl text-muted">{offer.summary}</p>
      <p className="mt-6 text-3xl font-semibold tabular-nums text-navy">
        {offer.monthlyEur == null ? "Price on the provider site" : formatEuro(offer.monthlyEur)}
      </p>
      <p className="mt-1 text-sm text-muted">
        {offer.monthlyEur == null
          ? "CompareX is not showing a rent or fee it does not have."
          : `${offer.basis === "published" ? "Published figure" : "Cited figure"}${offer.asOf ? ` · ${offer.asOf}` : ""}. Not a live price.`}
      </p>
      <p className="mt-4 max-w-2xl text-sm">{offer.priceDetail}</p>
      {offer.sourceLabel ? <p className="mt-2 text-xs text-muted">Source: {offer.sourceLabel}</p> : null}

      <dl className="mt-8 grid gap-3 sm:grid-cols-2">
        {offer.criteria.map((item) => (
          <div key={item.label} className="rounded-lg border border-line bg-card p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">{item.label}</dt>
            <dd className="mt-1 text-sm">{item.value}</dd>
          </div>
        ))}
      </dl>

      {readiness ? (
        <aside className="mt-8 rounded-xl border border-line bg-wash p-4 text-sm">
          <p className="font-medium">Integration status: not connected</p>
          <p className="mt-1 text-muted">{readiness.note}</p>
        </aside>
      ) : (
        <aside className="mt-8 rounded-xl border border-line bg-wash p-4 text-sm text-muted">
          This is a comparison card. The provider remains the contractual party. CompareX One applications currently
          start with spusu and yesss! mobile tariffs only.
        </aside>
      )}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {oneReady ? (
          <Link
            to="/one"
            search={{ offer: offer.id }}
            className="inline-flex h-12 items-center justify-center rounded-md bg-navy px-5 text-sm font-medium text-white"
          >
            Select this tariff
          </Link>
        ) : (
          <a
            href={offer.officialUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 items-center justify-center rounded-md bg-navy px-5 text-sm font-medium text-white"
          >
            Open provider site
          </a>
        )}
        <button
          type="button"
          disabled={saved}
          onClick={() => add(offer.id)}
          className="inline-flex h-12 items-center justify-center rounded-md border border-line bg-card px-5 text-sm font-medium disabled:opacity-60"
        >
          {saved ? "On shortlist" : "Add to shortlist"}
        </button>
      </div>
    </Container>
  );
}
