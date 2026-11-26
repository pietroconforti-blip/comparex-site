import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Container } from "@/components/shell";
import { getOffer, isCityId, offers } from "@/data/catalog";
import { mobileProvider } from "@/data/providers";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { formatEuro } from "@/lib/money";
import { getDashboard, saveMobileDraft, type Profile } from "@/lib/one.functions";

export const Route = createFileRoute("/one")({
  validateSearch: (search: Record<string, unknown>) => ({
    offer: typeof search.offer === "string" ? search.offer : "",
  }),
  component: OnePage,
});

const EMPTY: Profile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  university: "",
  addressLine: "",
  postalCode: "",
  city: "vienna",
};

const STEPS = ["Tariff", "Account", "Details", "Dashboard"] as const;

function returnPath(offerId: string) {
  return offerId ? `/one?offer=${offerId}` : "/one";
}

function OnePage() {
  const { offer: offerId } = Route.useSearch();
  const navigate = useNavigate();
  const { user, isPending } = useCurrentUserState();
  const offer = offerId ? getOffer(offerId) : undefined;
  const readiness = offer && offer.category === "mobile" ? mobileProvider(offer.provider) : null;
  const choosable = offers.filter(
    (item) => item.city === "vienna" && item.category === "mobile" && mobileProvider(item.provider),
  );
  const [profile, setProfile] = useState<Profile>(EMPTY);
  const [intermediaryConsent, setIntermediaryConsent] = useState(false);
  const [dataConsent, setDataConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const userId = user?.id;
    if (!userId) return;
    let cancelled = false;
    const email = user?.primaryEmail ?? "";
    getDashboard()
      .then((data) => {
        if (cancelled) return;
        if (data.profile) setProfile(data.profile);
        else if (email) setProfile((current) => ({ ...current, email }));
      })
      .catch(() => {
        if (!cancelled) setError("Your account could not be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.primaryEmail]);

  const step = !offer || !readiness ? 0 : !user ? 1 : 2;

  function setField<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!offer || !readiness) return;
    setSaving(true);
    setError(null);
    try {
      await saveMobileDraft({
        data: { profile, offerId: offer.id, intermediaryConsent, dataConsent },
      });
      await navigate({ to: "/dashboard" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The draft could not be saved.");
      setSaving(false);
    }
  }

  return (
    <Container className="py-8 sm:py-12">
      <p className="text-sm font-medium text-navy">CompareX One</p>
      <h1 className="mt-2 text-3xl">Prepare a mobile tariff</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        Choose a spusu or yesss! tariff, sign in, and save your details. CompareX keeps a draft and a referral
        reference. It does not open a provider registration, sign a contract, or send the application. That needs a
        written provider agreement, which is not in place.
      </p>
      <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Progress">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={`rounded-lg border px-3 py-3 text-sm ${
              index === step ? "border-navy bg-card" : index < step ? "border-line bg-card" : "border-line bg-wash text-muted"
            }`}
          >
            <span className="text-xs font-medium text-muted">{index + 1}</span>
            <p className="font-medium">{label}</p>
          </li>
        ))}
      </ol>

      {!offer || !readiness ? (
        <div className="mt-8">
          <h2 className="text-xl">1. Select a tariff</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Only spusu and yesss! are in the provider registry, and only as comparison targets. Other offers stay on
            the results page.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {choosable.map((item) => (
              <Link
                key={item.id}
                to="/one"
                search={{ offer: item.id }}
                className="rounded-xl border border-line bg-card p-5 hover:border-navy"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-muted">{item.provider}</p>
                <p className="mt-1 text-lg font-medium">{item.name}</p>
                <p className="mt-2 text-xl font-semibold tabular-nums text-navy">
                  {item.monthlyEur == null ? "Price on the provider site" : formatEuro(item.monthlyEur)}
                </p>
                <p className="mt-3 text-sm font-medium text-navy">Select this tariff</p>
              </Link>
            ))}
          </div>
          {offer && !readiness ? (
            <p className="mt-4 text-sm text-muted">
              {offer.name} is comparison only. CompareX One does not start a draft for this provider.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="h-fit rounded-xl border border-line bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{offer.provider}</p>
            <h2 className="mt-1 text-2xl">{offer.name}</h2>
            <p className="mt-3 text-2xl font-semibold tabular-nums text-navy">
              {offer.monthlyEur == null ? "See provider" : formatEuro(offer.monthlyEur)}
            </p>
            <p className="mt-2 text-sm text-muted">{offer.summary}</p>
            <dl className="mt-4 grid gap-2 text-sm">
              <Row label="What you are doing" value="Saving a CompareX draft" />
              <Row label="Contract party" value={offer.provider} />
              <Row label="Sent to provider" value="No" />
              <Row label="Commission" value="Not agreed" />
            </dl>
            <Link to="/one" search={{ offer: "" }} className="mt-4 inline-block text-sm text-navy">
              Choose a different tariff
            </Link>
          </aside>

          {isPending ? (
            <div className="h-64 animate-pulse rounded-xl bg-wash" />
          ) : !user ? (
            <section className="rounded-xl border border-line bg-card p-5">
              <h2 className="text-xl">2. Sign in</h2>
              <p className="mt-2 text-sm text-muted">
                Your profile and this tariff stay on your CompareX account. After you sign in you return here, with{" "}
                {offer.name} still selected.
              </p>
              <Link
                to="/login"
                search={{ from: returnPath(offer.id) }}
                className="mt-5 inline-flex h-11 items-center rounded-md bg-navy px-4 text-sm font-medium text-white"
              >
                Sign in to continue
              </Link>
            </section>
          ) : (
            <form onSubmit={(event) => void onSubmit(event)} className="rounded-xl border border-line bg-card p-5">
              <h2 className="text-xl">3. Your details</h2>
              <p className="mt-2 text-sm text-muted">
                Saved only in CompareX. {offer.provider} does not receive this form.
              </p>
              {!loaded ? <div className="mt-4 h-8 animate-pulse rounded-md bg-wash" /> : null}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field label="First name" value={profile.firstName} onChange={(value) => setField("firstName", value)} />
                <Field label="Last name" value={profile.lastName} onChange={(value) => setField("lastName", value)} />
                <Field label="Email" type="email" value={profile.email} onChange={(value) => setField("email", value)} />
                <Field label="Phone" value={profile.phone} onChange={(value) => setField("phone", value)} />
                <Field
                  label="Date of birth"
                  type="date"
                  value={profile.dateOfBirth}
                  onChange={(value) => setField("dateOfBirth", value)}
                />
                <Field
                  label="University"
                  value={profile.university}
                  onChange={(value) => setField("university", value)}
                  required={false}
                />
                <Field
                  label="Address"
                  value={profile.addressLine}
                  onChange={(value) => setField("addressLine", value)}
                  className="sm:col-span-2"
                />
                <Field label="Postal code" value={profile.postalCode} onChange={(value) => setField("postalCode", value)} />
                <label className="grid gap-1 text-sm">
                  <span className="font-medium">City</span>
                  <select
                    value={profile.city}
                    onChange={(event) => setField("city", isCityId(event.target.value) ? event.target.value : "vienna")}
                    className="h-11 rounded-md border border-line bg-paper px-3"
                  >
                    <option value="vienna">Vienna</option>
                    <option value="milan">Milan</option>
                  </select>
                </label>
              </div>
              <label className="mt-4 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={intermediaryConsent}
                  onChange={(event) => setIntermediaryConsent(event.target.checked)}
                  className="mt-1 size-4"
                />
                <span>
                  I understand CompareX is an intermediary. Any mobile contract is with {offer.provider}, not with
                  CompareX.
                </span>
              </label>
              <label className="mt-3 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={dataConsent}
                  onChange={(event) => setDataConsent(event.target.checked)}
                  className="mt-1 size-4"
                />
                <span>
                  I agree that CompareX stores this profile and draft so I can continue later. It is not sent to the
                  provider.
                </span>
              </label>
              {error ? <p className="mt-3 text-sm text-navy">{error}</p> : null}
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 rounded-md bg-navy px-4 text-sm font-medium text-white disabled:opacity-60"
                >
                  {saving ? "Saving draft" : "Save draft and open dashboard"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </Container>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  className = "",
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  className?: string;
  required?: boolean;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className={`grid gap-1 text-sm ${className}`} htmlFor={id}>
      <span className="font-medium">{label}</span>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-md border border-line bg-paper px-3"
      />
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-t border-line pt-2">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}