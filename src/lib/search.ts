import {
  categories,
  offers,
  type CategoryId,
  type CityId,
  type Offer,
} from "@/data/catalog";

const CATEGORY_WORDS: Record<CategoryId, RegExp> = {
  mobile: /\b(mobile|phone|sim|tariff|tarife|handy|spusu|yesss|data|gb|5g)\b/i,
  housing: /\b(room|rooms|flat|housing|accommodation|dorm|wohnung|rent|residence|wg)\b/i,
  transport: /\b(transport|ticket|pass|metro|tram|bike|wiener|atm|linien)\b/i,
  gym: /\b(gym|fitness|fitinn|mcfit|sport|training)\b/i,
  streaming: /\b(stream|streaming|netflix|spotify|disney|prime|music|film)\b/i,
};

export function inferCategory(query: string): CategoryId | null {
  const hits = categories.filter((category) => CATEGORY_WORDS[category.id].test(query));
  return hits.length === 1 ? hits[0].id : null;
}

function budgetCap(query: string): number | null {
  const match = query.match(/(?:under|below|max|bis)\s*€?\s*(\d{2,4})|€\s*(\d{2,4})/i);
  if (!match) return null;
  const value = Number(match[1] ?? match[2]);
  return Number.isFinite(value) ? value : null;
}

export function searchOffers(input: {
  city: CityId;
  category?: CategoryId | null;
  query: string;
}): { results: Offer[]; inferred: CategoryId | null; budget: number | null } {
  const query = input.query.trim();
  const inferred = input.category ? null : query ? inferCategory(query) : null;
  const category = input.category ?? inferred;
  const budget = query ? budgetCap(query) : null;
  const terms = query
    .toLowerCase()
    .replace(/€/g, " ")
    .split(/[^a-z0-9äöü]+/i)
    .filter((term) => term.length > 2 && !/^(under|below|with|for|the|and|student|students)$/.test(term));

  const results = offers.filter((offer) => {
    if (offer.city !== input.city) return false;
    if (category && offer.category !== category) return false;
    if (budget != null && offer.monthlyEur != null && offer.monthlyEur > budget) return false;
    if (terms.length === 0) return true;
    const hay = [
      offer.name,
      offer.provider,
      offer.summary,
      offer.category,
      offer.priceDetail,
      ...offer.tags,
      ...offer.criteria.map((item) => `${item.label} ${item.value}`),
    ]
      .join(" ")
      .toLowerCase();
    return terms.some((term) => hay.includes(term));
  });

  return { results, inferred, budget };
}
