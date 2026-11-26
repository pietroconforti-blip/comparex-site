import { Link, useNavigate } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { Dumbbell, House, Smartphone, TrainFront, Tv } from "lucide-react";
import { useState, type FormEvent } from "react";
import { OfferCard } from "@/components/offer-card";
import { CityToggle, Container } from "@/components/shell";
import { categories, offersFor, type CategoryId, type CityId, type Offer } from "@/data/catalog";
import { useCity } from "@/lib/use-city";

export const Route = createFileRoute("/")({ component: Home });

const ICONS: Record<CategoryId, typeof House> = {
  housing: House,
  mobile: Smartphone,
  transport: TrainFront,
  gym: Dumbbell,
  streaming: Tv,
};

const FEATURED: Record<CityId, string[]> = {
  vienna: ["vie-spusu-30", "vie-wl-youth", "vie-spotify"],
  milan: ["mil-atm-month", "mil-iliad", "mil-camplus"],
};

const EXAMPLES = ["Mobile plan with 100 GB", "Student room in Vienna", "Transport ticket for students", "Gym membership"];

function featuredFor(city: CityId): Offer[] {
  const pool = offersFor(city);
  const picked = FEATURED[city]
    .map((id) => pool.find((offer) => offer.id === id))
    .filter((offer): offer is Offer => offer != null);
  return picked.length > 0 ? picked : pool.slice(0, 3);
}

function Home() {
  const navigate = useNavigate();
  const { city, setCity } = useCity();
  const [query, setQuery] = useState("");
  const featured = featuredFor(city);

  function submit(event: FormEvent) {
    event.preventDefault();
    void navigate({ to: "/search", search: { q: query.trim(), city } });
  }

  return (
    <div>
      <Container className="py-10 sm:py-14">
        <p className="text-sm font-medium text-navy">Vienna first · free for students</p>
        <h1 className="mt-3 max-w-2xl text-4xl leading-tight sm:text-5xl">
          Compare essential services. Keep them in one place.
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          Mobile subscriptions, student accommodation, public transport, gym memberships and streaming. You discover
          and compare here. The contract, if you take one, is with the provider. CompareX does not charge you.
        </p>
        <div className="mt-8">
          <CityToggle city={city} onChange={setCity} />
        </div>
        <form onSubmit={submit} className="mt-6 max-w-xl" role="search">
          <label className="text-sm font-medium" htmlFor="home-search">
            Search offers
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="home-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Mobile plan with 100 GB"
              className="h-12 w-full rounded-md border border-line bg-card px-4 text-base"
            />
            <button type="submit" className="h-12 shrink-0 rounded-md bg-navy px-5 text-sm font-medium text-white">
              Search
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES.map((item) => (
              <Link
                key={item}
                to="/search"
                search={{ q: item, city }}
                className="rounded-md bg-wash px-3 py-2 text-sm text-muted hover:text-ink"
              >
                {item}
              </Link>
            ))}
          </div>
        </form>
      </Container>

      <Container className="pb-12">
        <h2 className="text-xl">Categories</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((category) => {
            const Icon = ICONS[category.id];
            return (
              <Link
                key={category.id}
                to="/search"
                search={{ q: "", city, category: category.id }}
                className="rounded-xl border border-line bg-card p-4 hover:border-navy"
              >
                <Icon className="size-5 text-navy" aria-hidden="true" />
                <p className="mt-3 font-medium">{category.label}</p>
                <p className="mt-1 text-sm text-muted">{category.blurb}</p>
              </Link>
            );
          })}
        </div>
      </Container>

      <Container className="pb-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl">Offers in {city === "vienna" ? "Vienna" : "Milan"}</h2>
          <Link to="/search" search={{ q: "", city }} className="text-sm font-medium text-navy">
            All results
          </Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {featured.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          Cited prices are not a live feed. Where no figure is published here, the provider site is the source.
        </p>
      </Container>

      <Container className="pb-14">
        <section className="rounded-xl border border-line bg-card p-5 sm:p-6">
          <p className="text-sm font-medium text-navy">CompareX One</p>
          <h2 className="mt-2 text-2xl">Select a mobile tariff, then track it.</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            The first service you can prepare in your account is mobile. You compare, sign in, save your details and
            follow the draft on your dashboard. spusu has not connected an application or signing flow, so CompareX
            cannot submit or confirm a contract.
          </p>
          <ol className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <li className="rounded-lg bg-wash p-4">
              <p className="font-medium">1. Compare</p>
              <p className="mt-1 text-muted">Open mobile results and choose a spusu or yesss! tariff.</p>
            </li>
            <li className="rounded-lg bg-wash p-4">
              <p className="font-medium">2. Account</p>
              <p className="mt-1 text-muted">Sign in, then enter the details the provider would need later.</p>
            </li>
            <li className="rounded-lg bg-wash p-4">
              <p className="font-medium">3. Draft</p>
              <p className="mt-1 text-muted">CompareX stores a draft. Status stays Draft. Nothing is sent.</p>
            </li>
            <li className="rounded-lg bg-wash p-4">
              <p className="font-medium">4. Dashboard</p>
              <p className="mt-1 text-muted">Price, status, referral reference and the next step live there.</p>
            </li>
          </ol>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link
              to="/search"
              search={{ q: "", city: "vienna", category: "mobile" }}
              className="inline-flex h-11 items-center justify-center rounded-md bg-navy px-4 text-sm font-medium text-white"
            >
              Compare mobile tariffs
            </Link>
            <Link
              to="/one"
              search={{ offer: "" }}
              className="inline-flex h-11 items-center justify-center rounded-md border border-line px-4 text-sm font-medium"
            >
              Open CompareX One
            </Link>
          </div>
        </section>
      </Container>
    </div>
  );
}