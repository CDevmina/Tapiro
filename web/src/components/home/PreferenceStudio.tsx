import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";

// A self-contained simulation of the Store API, used on the home page so
// visitors can see what consent does without logging in. Response bodies
// and error messages match tapiro-api-external/service/StoreOperationsService.js.

type Category = { id: string; name: string; score: number };

const START: Category[] = [
  { id: "105", name: "Audio", score: 0.86 },
  { id: "102", name: "Laptops", score: 0.64 },
  { id: "202", name: "Footwear", score: 0.47 },
  { id: "501", name: "Books", score: 0.31 },
  { id: "302", name: "Kitchenware", score: 0.18 },
];

const PRODUCTS: Record<string, { name: string; img: string; price: number }[]> =
  {
    "105": [
      { name: "Noise cancelling headphones", img: "headphones", price: 299 },
    ],
    "102": [
      { name: 'UltraBook Pro 14"', img: "dell-laptop", price: 1299 },
      { name: 'Gaming laptop 16"', img: "gaming-laptop", price: 1899 },
    ],
    "202": [
      { name: "Running sneakers", img: "sneakers", price: 129 },
      { name: "Leather ankle boots", img: "boots", price: 189 },
    ],
    "501": [
      { name: "Bestseller fiction novel", img: "fictionnoval", price: 18 },
    ],
    "302": [
      { name: "Smart coffee maker", img: "coffee", price: 149 },
      { name: "Steel cookware set", img: "steelpan", price: 239 },
    ],
  };

const FALLBACK = [
  { name: "Slim fit jeans", img: "jeans", price: 69 },
  { name: "Fitness tracker watch", img: "smartwatch", price: 199 },
  { name: "Smart coffee maker", img: "coffee", price: 149 },
];

const STORES = [
  { id: "kestrel", name: "Kestrel Outdoors" },
  { id: "pagefold", name: "Pagefold Books" },
];

function Switch({
  checked,
  onChange,
  label,
  tone = "mint",
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  tone?: "mint" | "blue";
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked
          ? tone === "mint"
            ? "bg-mint-500"
            : "bg-blue-600"
          : "bg-gray-300 dark:bg-gray-600"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 600, damping: 32 }}
        className={`h-5 w-5 rounded-full bg-white shadow ${checked ? "ml-[22px]" : "ml-0.5"}`}
      />
    </button>
  );
}

export default function PreferenceStudio() {
  const [cats, setCats] = useState(START);
  const [sharing, setSharing] = useState(true);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [store, setStore] = useState(STORES[0].id);

  const storeName = STORES.find((s) => s.id === store)!.name;
  const optedOut = blocked.includes(store);
  const status = !sharing ? 403 : optedOut ? 403 : 200;

  const ranked = useMemo(
    () => [...cats].sort((a, b) => b.score - a.score),
    [cats],
  );

  const body =
    status === 200
      ? {
          userId: "maya@example.com",
          preferences: ranked
            .filter((c) => c.score >= 0.1)
            .map((c) => ({ category: c.id, score: +c.score.toFixed(2) })),
          updatedAt: "2026-12-04T09:12:00Z",
        }
      : {
          code: 403,
          message: !sharing
            ? "User has not provided consent for data sharing"
            : "No consent: user has opted out from sharing data with this store",
        };

  const recommendations =
    status === 200
      ? ranked
          .filter((c) => c.score >= 0.1)
          .flatMap((c) => PRODUCTS[c.id].map((p) => ({ ...p, cat: c.name })))
          .slice(0, 4)
      : FALLBACK.map((p) => ({ ...p, cat: "Bestseller" }));

  const setScore = (id: string, score: number) =>
    setCats((cs) => cs.map((c) => (c.id === id ? { ...c, score } : c)));

  const toggleStore = (id: string) =>
    setBlocked((b) =>
      b.includes(id) ? b.filter((x) => x !== id) : [...b, id],
    );

  return (
    <div className="grid overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-[0_30px_80px_-40px_rgba(37,52,214,0.45)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] dark:border-gray-700 dark:bg-gray-800">
      {/* Shopper side */}
      <div className="border-b border-gray-200 p-5 sm:p-6 lg:border-r lg:border-b-0 dark:border-gray-700">
        <div className="mb-5 flex items-center gap-3">
          <div className="to-mint-500 font-display grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-blue-500 text-sm font-bold text-white">
            MR
          </div>
          <div>
            <p className="leading-tight font-semibold">Maya's profile</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Built from 41 purchases and searches
            </p>
          </div>
        </div>

        <ul className="space-y-3.5">
          {cats.map((c) => (
            <li key={c.id}>
              <div className="mb-1 flex justify-between text-sm">
                <label htmlFor={`cat-${c.id}`}>{c.name}</label>
                <span className="font-mono text-xs text-gray-500 tabular-nums dark:text-gray-400">
                  {c.score.toFixed(2)}
                </span>
              </div>
              <div className="relative h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-blue-600"
                  animate={{ width: `${c.score * 100}%` }}
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                />
                <input
                  id={`cat-${c.id}`}
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={c.score}
                  onChange={(e) => setScore(c.id, Number(e.target.value))}
                  className="absolute inset-0 h-2 w-full cursor-pointer opacity-0"
                />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Drag a bar to change how much Maya likes it.
        </p>

        <div className="mt-6 space-y-3 rounded-2xl bg-gray-50 p-4 dark:bg-gray-900/60">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium">Share my profile</span>
            <Switch
              checked={sharing}
              onChange={setSharing}
              label="Share my profile with stores"
            />
          </div>
          {STORES.map((s) => (
            <div
              key={s.id}
              className={`flex items-center justify-between gap-4 text-sm transition-opacity ${sharing ? "" : "opacity-40"}`}
            >
              <span>{s.name}</span>
              <Switch
                checked={!blocked.includes(s.id)}
                onChange={() => toggleStore(s.id)}
                label={`Allow ${s.name}`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Store side */}
      <div className="dot-grid flex min-w-0 flex-col bg-gray-50/60 p-5 sm:p-6 dark:bg-gray-900/40">
        <div
          role="tablist"
          aria-label="Store making the request"
          className="mb-4 inline-flex self-start rounded-full bg-gray-200/70 p-1 text-sm dark:bg-gray-700"
        >
          {STORES.map((s) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={store === s.id}
              onClick={() => setStore(s.id)}
              className="relative rounded-full px-3.5 py-1.5"
            >
              {store === s.id && (
                <motion.span
                  layoutId="store-pill"
                  className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-gray-900"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative">{s.name}</span>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl bg-gray-900 text-[12.5px] leading-relaxed text-gray-200 shadow-lg dark:bg-gray-950">
          <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2.5 font-mono">
            <span className="text-mint-400">GET</span>
            <span className="truncate text-gray-300">
              /users/maya@example.com/preferences
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={status}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 10, opacity: 0 }}
                className={`ml-auto rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  status === 200
                    ? "bg-mint-500/15 text-mint-300"
                    : "bg-tangerine-500/15 text-tangerine-400"
                }`}
              >
                {status === 200 ? "200 OK" : "403 Forbidden"}
              </motion.span>
            </AnimatePresence>
          </div>
          <pre className="h-[210px] overflow-auto px-4 py-3 font-mono break-words whitespace-pre-wrap">
            <AnimatePresence mode="wait" initial={false}>
              <motion.code
                key={JSON.stringify(body)}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.12 }}
                className="block"
              >
                {JSON.stringify(body, null, 2)}
              </motion.code>
            </AnimatePresence>
          </pre>
        </div>

        <p className="mt-5 mb-2.5 text-sm text-gray-600 dark:text-gray-300">
          {status === 200
            ? `What ${storeName} recommends to Maya`
            : `${storeName} gets nothing, so it falls back to bestsellers`}
        </p>
        <LayoutGroup>
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {recommendations.map((p) => (
                <motion.li
                  layout
                  key={p.img}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: status === 200 ? 1 : 0.55, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="grid aspect-square place-items-center overflow-hidden rounded-lg bg-white">
                    <img
                      src={`/products/${p.img}.webp`}
                      alt=""
                      className="h-full w-full object-contain p-1.5"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-1.5 truncate text-xs font-medium">
                    {p.name}
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    {p.cat} · ${p.price}
                  </p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </LayoutGroup>
      </div>
    </div>
  );
}
