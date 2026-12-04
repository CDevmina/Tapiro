import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

// Interactive version of the README's architecture diagram. Positions are in
// a 1000 x 460 coordinate space; the nodes are HTML buttons placed over an
// SVG of the edges so they stay keyboard accessible.

type Node = {
  id: string;
  label: string;
  tech: string;
  x: number;
  y: number;
  what: string;
};

const NODES: Node[] = [
  {
    id: "web",
    label: "Web app",
    tech: "React 19 + Vite",
    x: 110,
    y: 110,
    what: "Where shoppers edit their profile and stores manage API keys. Talks to the internal API with an Auth0 access token.",
  },
  {
    id: "shop",
    label: "Demo shop",
    tech: "React",
    x: 110,
    y: 350,
    what: "A pretend store. Sends purchases and searches, then asks for preferences to sort its catalogue.",
  },
  {
    id: "auth0",
    label: "Auth0",
    tech: "OIDC, roles",
    x: 400,
    y: 40,
    what: "Login, sign-up and role claims (user or store). A post-login action adds roles to the token.",
  },
  {
    id: "internal",
    label: "Internal API",
    tech: "Express + OpenAPI",
    x: 400,
    y: 200,
    what: "Profiles, privacy settings, API keys and usage. Every route is described in openapi.yaml and validated by oas3-tools.",
  },
  {
    id: "external",
    label: "Store API",
    tech: "Express, X-API-Key",
    x: 400,
    y: 380,
    what: "The public API stores call. Checks the key, checks consent, and returns 403 if the shopper said no.",
  },
  {
    id: "ml",
    label: "ML service",
    tech: "FastAPI + MiniLM",
    x: 650,
    y: 410,
    what: "Embeds each item with all-MiniLM-L6-v2, matches it to the taxonomy, and updates the shopper's category scores.",
  },
  {
    id: "mongo",
    label: "MongoDB",
    tech: "Atlas",
    x: 890,
    y: 130,
    what: "Users, stores, preference scores and the access log shoppers can read.",
  },
  {
    id: "redis",
    label: "Redis",
    tech: "Upstash",
    x: 890,
    y: 290,
    what: "Caches API key lookups and preference reads so the store path stays fast.",
  },
];

const EDGES: [string, string, string][] = [
  ["web", "auth0", "login"],
  ["web", "internal", "JWT"],
  ["shop", "external", "API key"],
  ["external", "ml", "events"],
  ["internal", "mongo", ""],
  ["external", "mongo", ""],
  ["ml", "mongo", "scores"],
  ["external", "redis", "cache"],
  ["internal", "redis", ""],
];

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

export default function ArchitectureMap() {
  const [active, setActive] = useState("external");
  const node = byId[active];
  const linked = new Set(
    EDGES.filter(([a, b]) => a === active || b === active).flatMap(([a, b]) => [
      a,
      b,
    ]),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
      <div className="dot-grid relative hidden aspect-[1000/460] rounded-[28px] border border-gray-200 bg-white md:block dark:border-gray-700 dark:bg-gray-800">
        <svg
          viewBox="0 0 1000 460"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          {EDGES.map(([a, b, label]) => {
            const A = byId[a];
            const B = byId[b];
            const on = a === active || b === active;
            return (
              <g key={a + b}>
                <motion.line
                  x1={A.x}
                  y1={A.y}
                  x2={B.x}
                  y2={B.y}
                  strokeWidth={on ? 2.5 : 1.5}
                  strokeDasharray={on ? "6 6" : "0"}
                  animate={{
                    stroke: on
                      ? "var(--color-blue-600)"
                      : "var(--color-gray-300)",
                    strokeDashoffset: on ? [0, -24] : 0,
                  }}
                  transition={{
                    strokeDashoffset: {
                      repeat: Infinity,
                      duration: 0.9,
                      ease: "linear",
                    },
                  }}
                />
                {label && on && (
                  <text
                    x={(A.x + B.x) / 2}
                    y={(A.y + B.y) / 2 - 8}
                    textAnchor="middle"
                    className="fill-blue-700 font-mono text-[13px] dark:fill-blue-300"
                  >
                    {label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {NODES.map((n) => {
          const on = n.id === active;
          const near = linked.has(n.id);
          return (
            <button
              key={n.id}
              onClick={() => setActive(n.id)}
              onMouseEnter={() => setActive(n.id)}
              aria-pressed={on}
              style={{
                left: `${(n.x / 1000) * 100}%`,
                top: `${(n.y / 460) * 100}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border px-4 py-2.5 text-left whitespace-nowrap shadow-sm transition-all duration-200 ${
                on
                  ? "scale-105 border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                  : near
                    ? "border-blue-300 bg-white dark:border-blue-500 dark:bg-gray-900"
                    : "border-gray-200 bg-white opacity-80 dark:border-gray-700 dark:bg-gray-900"
              }`}
            >
              <span className="block text-sm font-semibold">{n.label}</span>
              <span
                className={`block text-xs ${on ? "text-blue-100" : "text-gray-500 dark:text-gray-400"}`}
              >
                {n.tech}
              </span>
            </button>
          );
        })}
      </div>

      {/* Phones get a plain list to choose from instead of the map */}
      <div className="flex flex-wrap gap-2 md:hidden">
        {NODES.map((n) => (
          <button
            key={n.id}
            onClick={() => setActive(n.id)}
            aria-pressed={n.id === active}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              n.id === active
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-gray-300 dark:border-gray-600"
            }`}
          >
            {n.label}
          </button>
        ))}
      </div>

      <div className="rounded-[28px] bg-gray-900 p-7 text-gray-100 dark:bg-gray-950">
        <AnimatePresence mode="wait">
          <motion.div
            key={node.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-mint-300 font-mono text-xs">{node.tech}</p>
            <h3 className="mt-2 text-2xl font-bold text-white">{node.label}</h3>
            <p className="mt-3 leading-relaxed text-gray-300">{node.what}</p>
            <p className="mt-5 text-sm text-gray-400">
              Talks to{" "}
              {[...linked]
                .filter((id) => id !== node.id)
                .map((id) => byId[id].label)
                .join(", ")}
              .
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
