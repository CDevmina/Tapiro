import { useState } from "react";
import { motion } from "motion/react";
import { useAuth } from "../../hooks/useAuth";

// Shared demo accounts, created by tapiro-api-internal/scripts/seedDemo.js.
// The logins only show when the build sets these variables; without them the
// panel offers a normal sign-up instead.
const accounts = [
  {
    label: "Demo shopper",
    hint: "A month of shopping turned into a profile you can edit.",
    email: import.meta.env.VITE_DEMO_USER_EMAIL,
    password: import.meta.env.VITE_DEMO_USER_PASSWORD,
  },
  {
    label: "Demo store",
    hint: "API keys, request logs and usage charts.",
    email: import.meta.env.VITE_DEMO_STORE_EMAIL,
    password: import.meta.env.VITE_DEMO_STORE_PASSWORD,
  },
].filter((a) => a.email && a.password);

function CopyField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        });
      }}
      className="group flex w-full items-center justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2 text-left font-mono text-[13px] text-gray-800 transition hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-950"
    >
      <span className="truncate">{value}</span>
      <span className="shrink-0 font-sans text-xs text-gray-500 group-hover:text-blue-700 dark:group-hover:text-blue-300">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}

const DemoAccounts = () => {
  const { login } = useAuth();

  if (accounts.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-6 text-gray-900 dark:bg-gray-800 dark:text-gray-100">
        <p className="font-display text-xl font-semibold">Make an account</p>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Sign up as a shopper or a store. You pick which one after the first
          login.
        </p>
        <button
          onClick={() =>
            login({ authorizationParams: { screen_hint: "signup" } })
          }
          className="mt-5 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Sign up
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {accounts.map((a, i) => (
        <motion.div
          key={a.label}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.12, duration: 0.5 }}
          className="flex flex-col rounded-3xl bg-white p-5 text-gray-900 shadow-xl shadow-blue-900/20 dark:bg-gray-800 dark:text-gray-100"
        >
          <p className="font-display text-lg font-semibold">{a.label}</p>
          <p className="mt-1 mb-4 text-sm text-gray-600 dark:text-gray-300">
            {a.hint}
          </p>
          <div className="mt-auto space-y-2">
            <CopyField value={a.email} />
            <CopyField value={a.password} />
          </div>
          <button
            onClick={() =>
              login({ authorizationParams: { login_hint: a.email } })
            }
            className="mt-4 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Log in as {a.label.toLowerCase()}
          </button>
        </motion.div>
      ))}
    </div>
  );
};

export default DemoAccounts;
