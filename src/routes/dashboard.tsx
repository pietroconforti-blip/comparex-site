import { Link, Navigate, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Container } from "@/components/shell";
import { getOffer } from "@/data/catalog";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  cancelMobileDraft,
  getDashboard,
  recordHandoff,
  type DashboardData,
  type MobileDraft,
} from "@/lib/one.functions";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const { user, isPending } = useCurrentUserState();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  function reload() {
    return getDashboard()
      .then((next) => {
        setData(next);
        setError(null);
      })
      .catch(() => setError("The dashboard could not be loaded."));
  }

  useEffect(() => {
    const userId = user?.id;
    if (!userId) return;
    let cancelled = false;
    getDashboard()
      .then((next) => {
        if (!cancelled) setData(next);
      })
      .catch(() => {
        if (!cancelled) setError("The dashboard could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  if (isPending || (user && !data && !error)) {
    return (
      <Container className="py-12">
        <div className="h-48 animate-pulse rounded-xl bg-wash" />
      </Container>
    );
  }
  if (!user) return <Navigate to="/login" search={{ from: "/dashboard" }} />;

  return (
    <Container className="py-8 sm:py-12">
      <p className="text-sm font-medium text-navy">CompareX One</p>
      <h1 className="mt-2 text-3xl">Your services</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        Mobile comes first. Each card is a CompareX record: the tariff you selected, the price we cited, and a status
        CompareX itself created. Submitted, pending, approved, rejected and activated are not shown, because no
        provider has confirmed them.
      </p>
      {error ? <p className="mt-4 text-sm text-navy">{error}</p> : null}
      {note ? <p className="mt-4 text-sm text-navy">{note}</p> : null}

      <section className="mt-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl">Mobile</h2>
          <Link to="/one" search={{ offer: "" }} className="text-sm font-medium text-navy">
            Add a tariff
          </Link>
        </div>
        {data && data.drafts.length === 0 ? (
          <p className="mt-3 rounded-xl border border-line bg-card p-5 text-sm text-muted">
            No mobile tariff yet.{" "}
            <Link to="/search" search={{ q: "", city: "vienna", category: "mobile" }} className="text-navy">
              Compare tariffs
            </Link>{" "}
            and select spusu or yesss!.
          </p>
        ) : (
          <div className="mt-3 grid gap-3">
            {data?.drafts.map((draft) => (
              <MobileCard
                key={draft.id}
                draft={draft}
                onNote={setNote}
                onReload={() => void reload()}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl">Saved packages</h2>
        <p className="mt-1 text-sm text-muted">
          A package is your shortlist. It is not a purchase, and CompareX does not take payment for it.
        </p>
        {data && data.packages.length === 0 ? (
          <p className="mt-3 text-sm text-muted">None saved yet. Add offers from a result card, then save the shortlist.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {data?.packages.map((pkg) => (
              <li key={pkg.id} className="rounded-xl border border-line bg-card p-4">
                <p className="font-medium">{pkg.name}</p>
                <p className="text-xs text-muted">
                  {pkg.city === "vienna" ? "Vienna" : "Milan"} · saved {formatWhen(pkg.createdAt)}
                </p>
                <ul className="mt-2 text-sm">
                  {pkg.offerIds.map((id) => {
                    const offer = getOffer(id);
                    return <li key={id}>{offer ? `${offer.provider} · ${offer.name}` : id}</li>;
                  })}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>

      {data?.profile ? (
        <section className="mt-10 rounded-xl border border-line bg-card p-5 text-sm">
          <h2 className="text-xl">Profile on file</h2>
          <p className="mt-2">
            {data.profile.firstName} {data.profile.lastName} · {data.profile.email}
          </p>
          <p className="text-muted">
            {data.profile.addressLine}, {data.profile.postalCode} · {data.profile.university || "University not set"}
          </p>
          <Link to="/one" search={{ offer: "" }} className="mt-3 inline-block text-navy">
            Update while saving a tariff
          </Link>
        </section>
      ) : null}
    </Container>
  );
}

function MobileCard({
  draft,
  onNote,
  onReload,
}: {
  draft: MobileDraft;
  onNote: (value: string | null) => void;
  onReload: () => void;
}) {
  const open = draft.status === "draft";
  const status = open ? "Draft" : "Cancelled";
  const next = !open
    ? "You closed this draft in CompareX. The provider was not asked to cancel a contract."
    : draft.handoffAt
      ? "You opened the provider site yourself. That visit is logged. It is not an application, and CompareX still has no confirmation."
      : "Keep the draft here, or open the provider website yourself. CompareX cannot submit it.";

  return (
    <article className="rounded-xl border border-line bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Mobile</p>
          <h3 className="text-xl">{draft.offerName}</h3>
        </div>
        <p className="rounded-md bg-wash px-3 py-1 text-sm font-medium">{status}</p>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <Item label="Selected tariff" value={draft.offerName} />
        <Item label="Provider" value={draft.providerName} />
        <Item label="Monthly price" value={draft.monthlyLabel} />
        <Item
          label="Application status"
          value={open ? "Draft — stored in CompareX, not sent" : "Cancelled — closed by you in CompareX"}
        />
        <Item label="Submission date" value="Not submitted" />
        <Item label="Contract confirmation" value="Not confirmed" />
        <Item label="Activation status" value="Not activated" />
        <Item label="Next step" value={next} />
      </dl>
      <div className="mt-4 rounded-lg bg-wash p-4">
        <p className="text-sm font-medium">Referral record</p>
        <p className="mt-1 text-xs text-muted">
          Commission is not recognised. There is no signed agreement, and a draft is not an activated customer.
        </p>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <Item label="Customer reference" value={draft.referralRef} />
          <Item label="Application reference" value={draft.id.slice(0, 8).toUpperCase()} />
          <Item
            label="Referral attribution"
            value={draft.handoffAt ? `Provider site opened ${formatWhen(draft.handoffAt)}` : "Draft saved in CompareX"}
          />
          <Item label="Commission amount" value="Not agreed" />
          <Item label="Commission status" value="Not agreed" />
          <Item label="Payment date" value="None" />
        </dl>
      </div>
      {open ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="h-11 rounded-md bg-navy px-4 text-sm font-medium text-white"
            onClick={() => {
              onNote(null);
              recordHandoff({ data: draft.id })
                .then((result) => {
                  window.open(result.url, "_blank", "noopener,noreferrer");
                  onNote(
                    "The provider site opened in a new tab. CompareX did not submit an application and did not sign a contract.",
                  );
                  onReload();
                })
                .catch((caught: unknown) =>
                  onNote(caught instanceof Error ? caught.message : "The handoff was not recorded."),
                );
            }}
          >
            Open provider site
          </button>
          <button
            type="button"
            className="h-11 rounded-md border border-line px-4 text-sm"
            onClick={() => {
              cancelMobileDraft({ data: draft.id })
                .then(() => onReload())
                .catch(() => onNote("The draft could not be cancelled."));
            }}
          >
            Cancel draft
          </button>
        </div>
      ) : null}
    </article>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1">{value}</dd>
    </div>
  );
}

function formatWhen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "—";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(date);
}