import { Link } from "react-router";
import { BsGithub } from "react-icons/bs";
import { DEMO_SHOP_URL, GITHUB_URL } from "../config";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/brand/tapiro-mark.svg" className="h-8 w-8" alt="" />
            <span className="font-display text-xl font-bold">Tapiro</span>
          </Link>
          <p className="mt-3 max-w-sm text-sm text-gray-600 dark:text-gray-400">
            A preference profile that shoppers can read, edit and switch off,
            with an API for the stores they let in.
          </p>
        </div>
        <nav aria-label="Product">
          <p className="text-sm font-semibold">Product</p>
          <ul className="mt-3 space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li>
              <Link
                className="hover:text-blue-700 dark:hover:text-blue-300"
                to="/about"
              >
                About Tapiro
              </Link>
            </li>
            <li>
              <Link
                className="hover:text-blue-700 dark:hover:text-blue-300"
                to="/api-docs"
              >
                API docs
              </Link>
            </li>
            <li>
              <a
                className="hover:text-blue-700 dark:hover:text-blue-300"
                href={DEMO_SHOP_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Demo shop
              </a>
            </li>
          </ul>
        </nav>
        <nav aria-label="Project">
          <p className="text-sm font-semibold">Project</p>
          <ul className="mt-3 space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li>
              <a
                className="inline-flex items-center gap-2 hover:text-blue-700 dark:hover:text-blue-300"
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <BsGithub /> Source code
              </a>
            </li>
            <li>
              <Link
                className="hover:text-blue-700 dark:hover:text-blue-300"
                to="/#try"
              >
                Demo accounts
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-gray-200 dark:border-gray-800">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-gray-500 sm:px-6">
          © {new Date().getFullYear()} Tapiro. Demo data resets every night.
        </p>
      </div>
    </footer>
  );
}
