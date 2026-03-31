"use client";

import { useState, useTransition } from "react";
import type { SearchItem, SearchResponse } from "@/lib/book-search";

const initialForm = {
  author: "",
  title: "",
  prioritizeUk: true,
};

export default function BookHunter() {
  const [author, setAuthor] = useState(initialForm.author);
  const [title, setTitle] = useState(initialForm.title);
  const [prioritizeUk, setPrioritizeUk] = useState(initialForm.prioritizeUk);
  const [items, setItems] = useState<SearchItem[]>([]);
  const [query, setQuery] = useState<string>("");
  const [source, setSource] = useState<SearchResponse["source"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const canSearch = author.trim().length > 0 || title.trim().length > 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          author,
          title,
          prioritizeUk,
        }),
      });

      const data = (await response.json()) as SearchResponse | { error: string };

      if (!response.ok || "error" in data) {
        const message = "error" in data ? data.error : "Search failed.";
        setItems([]);
        setQuery("");
        setSource(null);
        setError(message);
        return;
      }

      setItems(data.items);
      setQuery(data.query);
      setSource(data.source);
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <section className="rounded-[2rem] border border-white/60 bg-white/85 p-6 shadow-[0_24px_80px_rgba(25,35,28,0.12)] backdrop-blur">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">
          Manual Search
        </p>
        <h2 className="mt-4 text-3xl font-semibold text-slate-900">
          Search by book title, author, or both.
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Results are ordered with UK listings first, then by price from lowest to highest.
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Book title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
              placeholder="The Left Hand of Darkness"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Author</span>
            <input
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white"
              placeholder="Ursula K. Le Guin"
            />
          </label>

          <label className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/80 px-4 py-4 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={prioritizeUk}
              onChange={(event) => setPrioritizeUk(event.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>
              Prioritize items located in the UK before applying the low-to-high price sort.
            </span>
          </label>

          <button
            type="submit"
            disabled={!canSearch || isPending}
            className="inline-flex w-full items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isPending ? "Searching eBay..." : "Search listings"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 px-4 py-4 text-sm text-slate-500">
          Try title only, author only, or a combined search. ISBN support and Excel upload can be added next.
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200/70 bg-[#fcfcf8] p-6 shadow-[0_24px_80px_rgba(46,58,49,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
              Results
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-900">
              {query ? `Matches for “${query}”` : "Run a search to see eBay listings"}
            </h3>
          </div>
          {source ? (
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
              {source === "ebay" ? "Live eBay data" : "Demo fallback"}
            </span>
          ) : null}
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        {source === "demo" ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800">
            Showing demo data because eBay API credentials are not configured yet. Add values to `.env.local` from `.env.example` to switch to live results.
          </div>
        ) : null}

        {!error && items.length === 0 ? (
          <div className="mt-6 rounded-[1.5rem] border border-dashed border-slate-300 bg-white/80 px-6 py-10 text-center text-slate-500">
            The result list will appear here after your first search.
          </div>
        ) : null}

        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="grid gap-4 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-[0_12px_32px_rgba(17,24,39,0.06)] md:grid-cols-[7rem_minmax(0,1fr)_auto] md:items-center"
            >
              <div className="flex h-28 items-center justify-center rounded-[1.25rem] bg-[radial-gradient(circle_at_top,_rgba(31,41,55,0.12),_rgba(255,255,255,0.95)_65%)] text-center text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full rounded-[1.25rem] object-cover"
                  />
                ) : (
                  <span>Book cover</span>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-xl font-semibold text-slate-900">{item.title}</h4>
                  {item.isUk ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
                      UK
                    </span>
                  ) : null}
                </div>

                <dl className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  <div>
                    <dt className="font-medium text-slate-500">Author hint</dt>
                    <dd>{item.authorHint || "Not available"}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Condition</dt>
                    <dd>{item.condition || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Seller</dt>
                    <dd>{item.seller || "Unknown"}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Location</dt>
                    <dd>{item.location || item.countryCode || "Unknown"}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col items-start gap-3 md:items-end">
                <div className="text-3xl font-semibold text-slate-950">
                  {formatPrice(item.priceValue, item.currency)}
                </div>
                <a
                  href={item.listingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-950 hover:text-slate-950"
                >
                  Open listing
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function formatPrice(value: number | null, currency: string | null): string {
  if (value === null) {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency || "GBP",
  }).format(value);
}
