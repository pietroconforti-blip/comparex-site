import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { OfferCard } from "@/components/offer-card";
import { CityToggle, Container } from "@/components/shell";
import { categories, isCategoryId, isCityId, type CategoryId, type CityId } from "@/data/catalog";
import { searchOffers } from "@/lib/search";

type SearchParams = {
  q: string;
  city: CityId;
  category?: CategoryId;
};

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchParams => {
    const category = typeof search.category === "string" && isCategoryId(search.category) ? search.category : undefined;
    return {
      q: typeof search.q === "string" ? search.q : "",
      city: typeof search.city === "string" && isCityId(search.city) ? search.city : "vienna",
      category,
    };
  },
  component: SearchPage,
});

function SearchPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  const category = (search.category ?? null) as CategoryId | null;
  const { results, inferred, budget } = searchOffers({
    city: search.city,
    category,
    query: search.q,
  });

  function update(next: Partial<{ q: string; city: CityId; category?: CategoryId }>) {
    void navigate({
      search: {
        q: next.q ?? search.q,
        city: next.city ?? search.city,
        category: "category" in next ? next.category : search.category,
      },
    });
  }

  return (
    <Container className="py-8 sm:py-10">
      <p className="text-sm font-medium text-navy">Results</p>
      <h1 className="mt-2 text-3xl">Offers</h1>
      <form
        className="mt-6 flex flex-col gap-3"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          update({ q: String(data.get("q") ?? "") });
        }}
      >
        <label className="sr-only" htmlFor="results-q">
          Search
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="results-q"
            name="q"
            defaultValue={search.q}
            key={search.q}
            placeholder="Search tariffs, rooms, passes"
            className="h-12 w-full rounded-md border border-line bg-card px-4"
          />
          <button type="submit" className="h-12 rounded-md bg-navy px-5 text-sm font-medium text-white">
            Search
          </button>
        </div>
      </form>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CityToggle city={search.city} onChange={(city) => update({ city })} />
        <div className="flex flex-wrap gap-2">
          <FilterChip active={!category} onClick={() => update({ category: undefined })}>
            All
          </FilterChip>
          {categories.map((item) => (
            <FilterChip
              key={item.id}
              active={category === item.id}
              onClick={() => update({ category: item.id })}
            >
              {item.label}
            </FilterChip>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm text-muted">
        {results.length} {results.length === 1 ? "offer" : "offers"}
        {inferred ? ` · filtered to ${inferred} from your words` : ""}
        {budget != null ? ` · cited prices above €${budget} hidden` : ""}
      </p>
      {results.length === 0 ? (
        <p className="mt-8 rounded-xl border border-line bg-card p-6 text-sm text-muted">
          Nothing matched. Try a category, or search without a price. Housing rents are often not listed here because
          CompareX does not invent them.
        </p>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {results.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      )}
    </Container>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={
        active
          ? "h-11 rounded-md bg-navy px-3 text-sm font-medium text-white"
          : "h-11 rounded-md bg-wash px-3 text-sm text-ink"
      }
    >
      {children}
    </button>
  );
}
