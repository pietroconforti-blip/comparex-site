import { createFileRoute } from "@tanstack/react-router";
import { Container } from "@/components/shell";
import { mobileProviders } from "@/data/providers";

export const Route = createFileRoute("/providers")({
  component: ProvidersPage,
});

const LABELS = {
  partnership: "Partnership",
  api: "API",
  sandbox: "Sandbox",
  embeddedSigning: "Signing inside CompareX",
  statusUpdates: "Status updates",
  commission: "Commission",
} as const;

function ProvidersPage() {
  return (
    <Container className="py-8 sm:py-12">
      <p className="text-sm font-medium text-navy">Intermediary</p>
      <h1 className="mt-2 max-w-2xl text-3xl">Provider readiness</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        CompareX earns only an agreed referral commission after a provider acquires a customer. Students do not pay
        CompareX. Providers are paid by their own customers. No mobile partnership, API or commission is in place, so
        nothing on this page is a live integration.
      </p>
      <div className="mt-8 grid gap-4">
        {mobileProviders.map((provider) => (
          <article key={provider.id} className="rounded-xl border border-line bg-card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl">{provider.name}</h2>
              <p className="text-sm text-muted">{provider.country} · mobile</p>
            </div>
            <p className="mt-3 max-w-2xl text-sm text-muted">{provider.note}</p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((key) => (
                <div key={key} className="rounded-lg bg-wash p-3">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted">{LABELS[key]}</dt>
                  <dd className="mt-1 text-sm font-medium">{label(provider[key])}</dd>
                </div>
              ))}
            </dl>
            <a href={provider.officialUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-navy">
              Official site
            </a>
          </article>
        ))}
      </div>
      <section className="mt-10 max-w-2xl text-sm">
        <h2 className="text-xl">Still to confirm with spusu</h2>
        <p className="mt-2 text-muted">
          None of these have a yes. CompareX will not invent an API, a signing flow or a commission until spusu
          confirms them in writing.
        </p>
        <ul className="mt-3 grid gap-2 text-muted">
          <li>Whether spusu offers an intermediary or partner programme.</li>
          <li>Whether CompareX can use an API or a sandbox.</li>
          <li>Whether an application can be submitted from CompareX.</li>
          <li>Whether registration and signing can stay inside CompareX.</li>
          <li>Whether spusu will send application and activation updates.</li>
          <li>Whether a referral commission is offered, and on what event.</li>
        </ul>
      </section>
      <section className="mt-10 max-w-2xl text-sm text-muted">
        <h2 className="text-xl text-ink">What is built, and what is not</h2>
        <ul className="mt-3 grid gap-2">
          <li>Built: comparison, city search, accounts, profiles, mobile drafts, packages, and a referral handoff log.</li>
          <li>Not available: a spusu or yesss! application, embedded contract signing, activation, or a commission payment.</li>
          <li>Later, only after a written agreement: registration inside CompareX, status updates, and commission on the event the contract names.</li>
        </ul>
      </section>
    </Container>
  );
}

function label(value: string) {
  return value.replaceAll("_", " ");
}
