type EbayTokenResponse = {
  access_token: string;
};

type EbaySearchItem = {
  itemId?: string;
  title?: string;
  itemWebUrl?: string;
  condition?: string;
  seller?: {
    username?: string;
  };
  image?: {
    imageUrl?: string;
  };
  price?: {
    value?: string;
    currency?: string;
  };
  itemLocation?: {
    city?: string;
    country?: string;
  };
  itemLocationCountry?: string;
};

type EbaySearchResponse = {
  itemSummaries?: EbaySearchItem[];
};

export type SearchPayload = {
  author?: string;
  title?: string;
  prioritizeUk?: boolean;
};

export type SearchItem = {
  id: string;
  title: string;
  authorHint: string | null;
  priceValue: number | null;
  currency: string | null;
  condition: string | null;
  seller: string | null;
  location: string | null;
  countryCode: string | null;
  imageUrl: string | null;
  listingUrl: string;
  isUk: boolean;
};

export type SearchResponse = {
  items: SearchItem[];
  query: string;
  source: "ebay" | "demo";
};

const DEFAULT_MARKETPLACE = "EBAY_GB";
const BOOKS_CATEGORY_ID = "267";

export function normalizeSearchPayload(payload: SearchPayload): SearchPayload {
  return {
    author: payload.author?.trim(),
    title: payload.title?.trim(),
    prioritizeUk: payload.prioritizeUk ?? true,
  };
}

export function buildSearchQuery(payload: SearchPayload): string {
  return [payload.title, payload.author].filter(Boolean).join(" ").trim();
}

export async function searchBooks(payload: SearchPayload): Promise<SearchResponse> {
  const normalized = normalizeSearchPayload(payload);
  const query = buildSearchQuery(normalized);

  if (!query) {
    throw new Error("Enter a book title, an author name, or both.");
  }

  try {
    const items = await searchEbay(query, normalized.prioritizeUk ?? true);

    return {
      items,
      query,
      source: "ebay",
    };
  } catch {
    return {
      items: sortItems(
        buildDemoItems(query, normalized.author, normalized.title),
        normalized.prioritizeUk ?? true,
      ),
      query,
      source: "demo",
    };
  }
}

async function searchEbay(query: string, prioritizeUk: boolean): Promise<SearchItem[]> {
  const clientId = process.env.EBAY_CLIENT_ID;
  const clientSecret = process.env.EBAY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Missing eBay API credentials.");
  }

  const marketplaceId = process.env.EBAY_MARKETPLACE_ID || DEFAULT_MARKETPLACE;
  const token = await getAccessToken(clientId, clientSecret);
  const url = new URL("https://api.ebay.com/buy/browse/v1/item_summary/search");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "25");
  url.searchParams.set("category_ids", BOOKS_CATEGORY_ID);

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "X-EBAY-C-MARKETPLACE-ID": marketplaceId,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`eBay search failed with status ${response.status}.`);
  }

  const data = (await response.json()) as EbaySearchResponse;
  const items = (data.itemSummaries ?? []).map((item, index) => mapEbayItem(item, index));

  return sortItems(items, prioritizeUk);
}

async function getAccessToken(clientId: string, clientSecret: string): Promise<string> {
  const encodedCredentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    scope: "https://api.ebay.com/oauth/api_scope",
  });

  const response = await fetch("https://api.ebay.com/identity/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${encodedCredentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`eBay auth failed with status ${response.status}.`);
  }

  const data = (await response.json()) as EbayTokenResponse;
  return data.access_token;
}

function mapEbayItem(item: EbaySearchItem, index: number): SearchItem {
  const countryCode = item.itemLocationCountry ?? item.itemLocation?.country ?? null;
  const location =
    [item.itemLocation?.city, item.itemLocation?.country].filter(Boolean).join(", ") || null;
  const parsedPrice = item.price?.value ? Number.parseFloat(item.price.value) : Number.NaN;
  const priceValue = Number.isFinite(parsedPrice) ? parsedPrice : null;

  return {
    id: item.itemId ?? `ebay-${index}`,
    title: item.title ?? "Untitled listing",
    authorHint: extractAuthorHint(item.title),
    priceValue,
    currency: item.price?.currency ?? null,
    condition: item.condition ?? null,
    seller: item.seller?.username ?? null,
    location,
    countryCode,
    imageUrl: item.image?.imageUrl ?? null,
    listingUrl: item.itemWebUrl ?? "https://www.ebay.co.uk/",
    isUk: isUkLocation(countryCode, location),
  };
}

function buildDemoItems(query: string, author?: string, title?: string): SearchItem[] {
  const titleLabel = title || query;
  const authorHint = author || extractAuthorHint(query);

  return [
    {
      id: "demo-1",
      title: `${titleLabel} hardcover`,
      authorHint,
      priceValue: 3.99,
      currency: "GBP",
      condition: "Good",
      seller: "bookbarn-uk",
      location: "Manchester, United Kingdom",
      countryCode: "GB",
      imageUrl: null,
      listingUrl: "https://www.ebay.co.uk/",
      isUk: true,
    },
    {
      id: "demo-2",
      title: `${titleLabel} paperback`,
      authorHint,
      priceValue: 5.5,
      currency: "GBP",
      condition: "Very Good",
      seller: "southcoastbooks",
      location: "Brighton, United Kingdom",
      countryCode: "GB",
      imageUrl: null,
      listingUrl: "https://www.ebay.co.uk/",
      isUk: true,
    },
    {
      id: "demo-3",
      title: `${titleLabel} first edition`,
      authorHint,
      priceValue: 4.2,
      currency: "GBP",
      condition: "Acceptable",
      seller: "worldwide-reads",
      location: "Dublin, Ireland",
      countryCode: "IE",
      imageUrl: null,
      listingUrl: "https://www.ebay.co.uk/",
      isUk: false,
    },
    {
      id: "demo-4",
      title: `${titleLabel} ex-library copy`,
      authorHint,
      priceValue: 8.9,
      currency: "GBP",
      condition: "Good",
      seller: "atlantic-books",
      location: "Berlin, Germany",
      countryCode: "DE",
      imageUrl: null,
      listingUrl: "https://www.ebay.co.uk/",
      isUk: false,
    },
  ];
}

function sortItems(items: SearchItem[], prioritizeUk: boolean): SearchItem[] {
  return [...items].sort((left, right) => {
    if (prioritizeUk && left.isUk !== right.isUk) {
      return left.isUk ? -1 : 1;
    }

    const leftPrice = left.priceValue ?? Number.POSITIVE_INFINITY;
    const rightPrice = right.priceValue ?? Number.POSITIVE_INFINITY;

    if (leftPrice !== rightPrice) {
      return leftPrice - rightPrice;
    }

    return left.title.localeCompare(right.title);
  });
}

function isUkLocation(countryCode: string | null, location: string | null): boolean {
  if (countryCode?.toUpperCase() === "GB") {
    return true;
  }

  const locationText = location?.toLowerCase() ?? "";
  return ["united kingdom", "england", "scotland", "wales", "northern ireland"].some((term) =>
    locationText.includes(term),
  );
}

function extractAuthorHint(query: string | undefined): string | null {
  if (!query) {
    return null;
  }

  const parts = query.split(" by ");
  return parts.length > 1 ? parts[parts.length - 1].trim() : null;
}
