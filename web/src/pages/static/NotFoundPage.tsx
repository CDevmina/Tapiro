import { Link } from "react-router";
import { motion } from "motion/react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-260px)] max-w-xl flex-col items-start justify-center px-4 py-16 sm:px-6">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-tangerine-600 font-mono text-sm"
      >
        404 Not Found
      </motion.p>
      <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
        Nothing lives at this address.
      </h1>
      <p className="mt-4 text-gray-600 dark:text-gray-300">
        The link may be old, or the page was never here. The home page has the
        live demo and the demo accounts.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        Go to the home page
      </Link>
    </div>
  );
}
