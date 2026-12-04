import { Link } from "react-router";
import { motion } from "motion/react";
import ArchitectureMap from "../../components/home/ArchitectureMap";
import { DEMO_SHOP_URL, GITHUB_URL } from "../../config";

const decisions = [
  {
    title: "Consent is checked by the API, not the UI",
    body: "The Store API refuses with a 403 when sharing is off or the store is blocked. A store can't get around it by calling the endpoint directly, because the check happens before any data is read.",
  },
  {
    title: "A small embedding model on CPU",
    body: "all-MiniLM-L6-v2 is about 90 MB and fast enough on a scale-to-zero container. It maps free-text product names onto the taxonomy without a GPU bill.",
  },
  {
    title: "OpenAPI first",
    body: "Both Express APIs are written against openapi.yaml and validated by oas3-tools. The web app's TypeScript client is generated from the same file, so the types can't drift.",
  },
  {
    title: "Redis in front of the hot path",
    body: "API key lookups and preference reads are cached with short TTLs, and the cache is cleared when a shopper changes their privacy settings.",
  },
  {
    title: "A demo that cleans up after itself",
    body: "GitHub Actions deploys on every push and re-seeds the demo accounts every night, so whatever visitors change is gone by morning.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-3xl"
      >
        <h1 className="text-4xl leading-tight font-bold sm:text-5xl">
          Stores already guess what you like. Tapiro lets you check their
          working.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-gray-600 dark:text-gray-300">
          Every shop builds its own picture of you from what you buy, and you
          never see it. Tapiro keeps one profile per shopper, shows it to them
          in full, and only hands it to stores they've allowed. Stores get
          better data than they'd collect alone, and shoppers get a say.
        </p>
      </motion.div>

      <section className="mt-16">
        <h2 className="text-2xl font-bold sm:text-3xl">How the pieces fit</h2>
        <p className="mt-2 mb-8 max-w-2xl text-gray-600 dark:text-gray-300">
          Pick a service to see what it does and who it talks to.
        </p>
        <ArchitectureMap />
      </section>

      <section className="mt-20 grid gap-10 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Decisions worth explaining
          </h2>
          <p className="mt-3 text-gray-600 dark:text-gray-300">
            The parts that took the most thought, and why they ended up the way
            they did.
          </p>
        </div>
        <dl className="divide-y divide-gray-200 dark:divide-gray-800">
          {decisions.map((d) => (
            <div key={d.title} className="py-5 first:pt-0">
              <dt className="font-display text-lg font-semibold">{d.title}</dt>
              <dd className="mt-1.5 leading-relaxed text-gray-600 dark:text-gray-300">
                {d.body}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20 flex flex-col items-start gap-6 rounded-[28px] border border-gray-200 bg-white p-8 sm:flex-row sm:items-center sm:justify-between dark:border-gray-700 dark:bg-gray-800">
        <div>
          <h2 className="text-2xl font-bold">See it working</h2>
          <p className="mt-1 text-gray-600 dark:text-gray-300">
            Log in with a demo account, or read the code.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/#try"
            className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Demo accounts
          </Link>
          <a
            href={DEMO_SHOP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-gray-300 px-5 py-2.5 text-sm font-semibold transition hover:border-gray-400 dark:border-gray-600"
          >
            Demo shop
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-gray-300 px-5 py-2.5 text-sm font-semibold transition hover:border-gray-400 dark:border-gray-600"
          >
            GitHub
          </a>
        </div>
      </section>
    </div>
  );
}
