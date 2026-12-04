import { useEffect, useState } from "react";
import {
  Avatar,
  DarkThemeToggle,
  Dropdown,
  DropdownDivider,
  DropdownHeader,
  DropdownItem,
} from "flowbite-react";
import { AnimatePresence, motion } from "motion/react";
import { HiBars3, HiXMark } from "react-icons/hi2";
import { Link, NavLink, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { useUserMetadata } from "../api/hooks/useAuthHooks";
import { DEMO_SHOP_URL } from "../config";

export function Header() {
  const { isLoading, isAuthenticated, user, userRoles, login, logout } =
    useAuth();
  const { data: userMetadata, isLoading: metadataLoading } = useUserMetadata();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating
  useEffect(() => setOpen(false), [location.pathname]);

  const role = userRoles.includes("store")
    ? "store"
    : userRoles.includes("user")
      ? "user"
      : null;
  const dashboardLink = role ? `/dashboard/${role}` : "/";
  const profileLink = role ? `/profile/${role}` : "/";

  const displayName =
    userMetadata?.metadata?.nickname || user?.nickname || user?.name || "User";

  const links = [
    { to: "/", label: "Home", end: true },
    { to: "/about", label: "About" },
    ...(isAuthenticated
      ? [{ to: dashboardLink, label: "Dashboard", match: "/dashboard" }]
      : []),
    { to: "/api-docs", label: "API docs" },
  ];

  const isActive = (l: (typeof links)[number]) =>
    "match" in l && l.match
      ? location.pathname.startsWith(l.match)
      : "end" in l && l.end
        ? location.pathname === l.to
        : location.pathname.startsWith(l.to);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled || open
          ? "border-b border-gray-200/80 bg-white/80 shadow-[0_8px_30px_-20px_rgba(20,27,46,0.35)] backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/80"
          : "border-b border-transparent"
      }`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center gap-6 px-4 transition-[height] duration-300 sm:px-6 ${
          scrolled ? "h-14" : "h-[72px]"
        }`}
      >
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/icons/logo/tapiro.png" className="h-7 w-7" alt="" />
          <span className="font-display text-xl font-bold tracking-tight">
            Tapiro
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink
              key={l.label}
              to={l.to}
              className="relative rounded-full px-3.5 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
            >
              {isActive(l) && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-gray-100 dark:bg-gray-800"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <span
                className={`relative ${isActive(l) ? "text-gray-900 dark:text-white" : ""}`}
              >
                {l.label}
              </span>
            </NavLink>
          ))}
          <a
            href={DEMO_SHOP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-3.5 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
          >
            Demo shop
            <span aria-hidden className="ml-1 text-gray-400">
              ↗
            </span>
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <DarkThemeToggle className="rounded-full" />
          {isLoading || metadataLoading ? (
            <LoadingSpinner
              size="sm"
              message=""
              className="flex h-auto w-auto items-center p-0"
            />
          ) : isAuthenticated ? (
            <Dropdown
              arrowIcon={false}
              inline
              label={
                <Avatar
                  alt="Account menu"
                  img={user?.picture}
                  rounded
                  size="sm"
                />
              }
            >
              <DropdownHeader>
                <span className="block text-sm">{displayName}</span>
                <span className="block truncate text-sm font-medium">
                  {user?.email}
                </span>
              </DropdownHeader>
              <DropdownItem as={Link} to={dashboardLink}>
                Dashboard
              </DropdownItem>
              <DropdownItem as={Link} to={profileLink}>
                Profile
              </DropdownItem>
              <DropdownDivider />
              <DropdownItem onClick={() => logout()}>Sign out</DropdownItem>
            </Dropdown>
          ) : (
            <button
              onClick={() => login()}
              className="rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 dark:bg-white dark:text-gray-900 dark:hover:bg-blue-100"
            >
              Log in
            </button>
          )}
          <button
            className="grid h-10 w-10 place-items-center rounded-full text-gray-700 hover:bg-gray-100 md:hidden dark:text-gray-200 dark:hover:bg-gray-800"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? (
              <HiXMark className="h-6 w-6" />
            ) : (
              <HiBars3 className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden md:hidden"
          >
            <ul className="space-y-1 px-4 pb-4">
              {links.map((l) => (
                <li key={l.label}>
                  <NavLink
                    to={l.to}
                    className={`block rounded-xl px-3 py-2.5 text-base font-medium ${
                      isActive(l)
                        ? "bg-gray-100 dark:bg-gray-800"
                        : "text-gray-600 dark:text-gray-300"
                    }`}
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <a
                  href={DEMO_SHOP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl px-3 py-2.5 text-base font-medium text-gray-600 dark:text-gray-300"
                >
                  Demo shop ↗
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
