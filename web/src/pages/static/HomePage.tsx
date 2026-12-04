import { useEffect, useRef, useState } from "react";
import { Toast, ToastToggle } from "flowbite-react";
import { HiCheck } from "react-icons/hi2";
import { Link } from "react-router";
import { motion, useInView } from "motion/react";
import PreferenceStudio from "../../components/home/PreferenceStudio";
import DemoAccounts from "../../components/home/DemoAccounts";
import { DEMO_SHOP_URL, GITHUB_URL } from "../../config";

const ease = [0.22, 1, 0.36, 1] as const;

const steps = [
  {
    title: "A store sends what happened",
    body: "Purchases and searches go to the Store API with the store's API key.",
    code: "POST /users/data",
  },
  {
    title: "Tapiro works out the taste",
    body: "A FastAPI service matches each item to a category with all-MiniLM-L6-v2 embeddings and updates the shopper's scores.",
    code: "taxonomy.yaml → scores",
  },
  {
    title: "The shopper decides",
    body: "They log in, see every score, edit it, switch sharing off or block one store.",
    code: "privacySettings",
  },
  {
    title: "The store asks, and maybe gets",
    body: "Stores read preferences back for recommendations, but only for shoppers who said yes.",
    code: "GET /users/{id}/preferences",
  },
];

const stack = [
  { name: "React 19", icon: "react" },
  { name: "Node.js", icon: "nodejs" },
  { name: "FastAPI", icon: "fastapi" },
  { name: "Sentence Transformers", icon: "huggingface" },
  { name: "MongoDB", icon: "mongodb" },
  { name: "Redis", icon: "redis" },
  { name: "Auth0", icon: "auth0" },
  { name: "OpenAPI", icon: "swagger" },
];

function Steps() {
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });

  return (
    <ol ref={ref} className="relative grid gap-10 md:grid-cols-4 md:gap-6">
      {/* The track that fills once, left to right, when the steps scroll in */}
      <div className="absolute top-[19px] right-0 left-0 hidden h-px bg-gray-200 md:block dark:bg-gray-700">
        <motion.div
          className="h-full origin-left bg-blue-600"
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 1.6, ease }}
        />
      </div>
      {steps.map((s, i) => (
        <motion.li
          key={s.title}
          className="relative"
          initial={{ opacity: 0, y: 14 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.25 + i * 0.35, duration: 0.6, ease }}
        >
          <span className="font-display relative grid h-10 w-10 place-items-center rounded-full border border-blue-600 bg-white font-semibold text-blue-700 dark:bg-gray-900 dark:text-blue-300">
            {i + 1}
          </span>
          <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-gray-600 dark:text-gray-300">
            {s.body}
          </p>
          <code className="mt-3 inline-block rounded-md bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            {s.code}
          </code>
        </motion.li>
      ))}
    </ol>
  );
}

export default function HomePage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const message = sessionStorage.getItem("showPostLogoutToast");
    if (message) {
      setToastMessage(message);
      sessionStorage.removeItem("showPostLogoutToast");
      const timer = setTimeout(() => setToastMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <div className="relative overflow-x-clip">
      {toastMessage && (
        <Toast className="fixed top-20 right-5 z-50 shadow-lg">
          <div className="bg-mint-100 text-mint-700 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
            <HiCheck className="h-5 w-5" />
          </div>
          <div className="ml-3 text-sm">{toastMessage}</div>
          <ToastToggle onDismiss={() => setToastMessage(null)} />
        </Toast>
      )}

      {/* Hero: the headline, then the live consent simulator as the visual */}
      <section className="relative">
        <div className="dot-grid pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="pointer-events-none absolute -top-40 right-[-10%] -z-10 h-[520px] w-[520px] rounded-full bg-blue-400/25 blur-[120px] dark:bg-blue-600/25" />
        <div className="mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 lg:pt-20">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className="max-w-4xl text-[2.6rem] leading-[1.02] font-bold sm:text-6xl lg:text-7xl"
          >
            Shoppers own their taste profile. Stores have to ask.
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease }}
            className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
          >
            <p className="max-w-xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
              Tapiro turns purchases and searches into a preference profile.
              Shoppers can see it, change it and pick which stores may read it.
              Stores get it with one API call. Try it below. The dark panel is
              what a store's server would get back.
            </p>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a
                href="#try"
                className="inline-flex items-center rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(48,70,242,0.8)] transition hover:bg-blue-700"
              >
                Log in with a demo account
              </a>
              <a
                href={DEMO_SHOP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-gray-300 bg-white/70 px-5 py-3 text-sm font-semibold backdrop-blur transition hover:border-gray-400 dark:border-gray-600 dark:bg-gray-800/70"
              >
                Open the demo shop
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease }}
            className="mt-12"
          >
            <PreferenceStudio />
          </motion.div>
        </div>
      </section>

      {/* How it works: a real four-step sequence */}
      <section className="border-y border-gray-200 bg-white py-20 dark:border-gray-800 dark:bg-gray-900/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">
            How a recommendation gets made
          </h2>
          <p className="mt-3 mb-12 max-w-2xl text-gray-600 dark:text-gray-300">
            Four services, one round trip. The shopper sits in the middle of it,
            not at the end.
          </p>
          <Steps />
        </div>
      </section>

      {/* Two audiences, shown side by side with different weight */}
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
          <div className="rounded-[28px] border border-gray-200 bg-white p-8 dark:border-gray-700 dark:bg-gray-800">
            <h2 className="text-2xl font-bold">For shoppers</h2>
            <ul className="mt-6 space-y-5 text-[15px]">
              {[
                [
                  "See the whole profile",
                  "Every category score Tapiro holds, and the purchases behind it.",
                ],
                [
                  "Edit what's wrong",
                  "Bought a drill once as a gift? Turn Home Improvement down.",
                ],
                [
                  "Choose who reads it",
                  "Switch sharing off everywhere, or block a single store.",
                ],
                [
                  "Watch who asked",
                  "A log of which store read your preferences and when.",
                ],
              ].map(([t, b]) => (
                <li key={t} className="flex gap-4">
                  <span className="bg-mint-500 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" />
                  <span>
                    <span className="font-semibold">{t}.</span>{" "}
                    <span className="text-gray-600 dark:text-gray-300">
                      {b}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[28px] bg-gray-900 p-8 text-gray-100 dark:bg-gray-950">
            <h2 className="text-2xl font-bold text-white">For stores</h2>
            <p className="mt-3 text-[15px] text-gray-300">
              Create an API key in the store dashboard, send events, read scores
              back. Usage is metered per key.
            </p>
            <pre className="mt-6 overflow-x-auto rounded-2xl bg-black/30 p-5 font-mono text-[12.5px] leading-relaxed">
              <code>
                <span className="text-gray-500">
                  # what did this shopper like?
                </span>
                {"\n"}curl https://api.tapiro.example/users/\{"\n"}
                {"  "}maya@example.com/preferences \{"\n"}
                {"  "}-H{" "}
                <span className="text-mint-300">"X-API-Key: $TAPIRO_KEY"</span>
                {"\n\n"}
                <span className="text-gray-500">
                  # 200 with scores, or 403 if she said no
                </span>
              </code>
            </pre>
            <Link
              to="/api-docs"
              className="mt-6 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition hover:bg-blue-50"
            >
              Read the API docs
            </Link>
          </div>
        </div>
      </section>

      {/* Live demo */}
      <section id="try" className="scroll-mt-20 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-[32px] bg-blue-600 p-8 text-white sm:p-12">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <h2 className="text-3xl font-bold sm:text-4xl">
                  Poke at the real thing
                </h2>
                <p className="mt-4 max-w-md text-blue-100">
                  Two shared accounts with a month of shopping already loaded.
                  Log in as the shopper to change the profile, then open the
                  demo shop and watch its recommendations follow. Demo data
                  resets every night.
                </p>
                <a
                  href={DEMO_SHOP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                >
                  Open the demo shop
                </a>
              </div>
              <DemoAccounts />
            </div>
          </div>
        </div>
      </section>

      {/* Stack */}
      <section className="border-t border-gray-200 py-14 dark:border-gray-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xs text-sm text-gray-600 dark:text-gray-400">
            Three services, two databases, one login provider.{" "}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 underline-offset-4 hover:underline dark:text-blue-300"
            >
              Source on GitHub
            </a>
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-4">
            {stack.map((t) => (
              <li
                key={t.name}
                className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
              >
                <img
                  src={`/icons/tech/${t.icon}.svg`}
                  alt=""
                  className="h-5 w-5"
                />
                {t.name}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
