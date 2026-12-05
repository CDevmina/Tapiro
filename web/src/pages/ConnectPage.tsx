import { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../hooks/useAuth";
import { useLookupStores } from "../api/hooks/useStoreHooks";
import {
  useOptInToStore,
  useOptOutFromStore,
  useStoreConsentLists,
  useUserPreferences,
  useUserProfile,
} from "../api/hooks/useUserHooks";
import { useTaxonomy } from "../api/hooks/useTaxonomyHooks";
import LoadingSpinner from "../components/common/LoadingSpinner";

// "Connect with Tapiro": a store sends a shopper here (the link comes from
// GET /store on the Store API). The shopper sees exactly what the store would
// get and decides. Stores have no access until the shopper allows them here or
// on the Data Sharing page.

type Decision = "allowed" | "denied" | null;

function Card({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 22 }}
      className="w-full max-w-lg rounded-[28px] border border-gray-200 bg-white p-6 shadow-[0_30px_80px_-40px_rgba(37,52,214,0.45)] sm:p-8 dark:border-gray-700 dark:bg-gray-800"
    >
      {children}
    </motion.div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-12">
      {children}
    </div>
  );
}

export default function ConnectPage() {
  const { storeId = "" } = useParams();
  const location = useLocation();
  const {
    isAuthenticated,
    isLoading: authLoading,
    userRoles,
    login,
  } = useAuth();
  const isShopper = userRoles.includes("user");

  const stores = useLookupStores(isShopper ? [storeId] : []);
  const consent = useStoreConsentLists();
  const profile = useUserProfile();
  const prefs = useUserPreferences();
  const taxonomy = useTaxonomy();
  const optIn = useOptInToStore();
  const optOut = useOptOutFromStore();
  const [decision, setDecision] = useState<Decision>(null);

  const store = stores.data?.find((s) => s.storeId === storeId);
  const alreadyAllowed = !!consent.data?.optInStores?.includes(storeId);
  const sharingOn = !!profile.data?.privacySettings?.dataSharingConsent;

  const topInterests = useMemo(() => {
    const names = new Map(
      (taxonomy.data?.categories || []).map((c) => [c.id, c.name]),
    );
    return [...(prefs.data?.preferences || [])]
      .filter((p) => p.score >= 0.1)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((p) => ({
        id: p.category,
        name: names.get(p.category) || p.category,
        score: p.score,
      }));
  }, [prefs.data, taxonomy.data]);

  if (authLoading) {
    return (
      <Shell>
        <LoadingSpinner message="Checking your session..." />
      </Shell>
    );
  }

  if (!isAuthenticated) {
    return (
      <Shell>
        <Card>
          <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
            Connect with Tapiro
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold">
            A store wants to personalise your shopping
          </h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300">
            Sign in to see which store is asking and exactly what it would get.
            Nothing is shared until you say yes.
          </p>
          <button
            onClick={() => login({ appState: { returnTo: location.pathname } })}
            className="mt-6 w-full rounded-full bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Sign in to continue
          </button>
        </Card>
      </Shell>
    );
  }

  if (userRoles.length === 0) {
    return (
      <Shell>
        <Card>
          <h1 className="font-display text-2xl font-bold">
            Finish setting up your account first
          </h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300">
            Complete your Tapiro sign-up, then open this link again to decide
            about this store.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Go to Tapiro
          </Link>
        </Card>
      </Shell>
    );
  }

  if (!isShopper) {
    return (
      <Shell>
        <Card>
          <h1 className="font-display text-2xl font-bold">
            This page is for shoppers
          </h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300">
            You're signed in with a store account. Shoppers use this link to
            allow a store. Send it to them, or sign in as a shopper to try it.
          </p>
        </Card>
      </Shell>
    );
  }

  if (stores.isLoading || consent.isLoading || profile.isLoading) {
    return (
      <Shell>
        <LoadingSpinner message="Loading the request..." />
      </Shell>
    );
  }

  if (!store) {
    return (
      <Shell>
        <Card>
          <h1 className="font-display text-2xl font-bold">
            We couldn't find that store
          </h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300">
            The link may be wrong or the store may have closed its account.
            Nothing has been shared.
          </p>
        </Card>
      </Shell>
    );
  }

  const busy = optIn.isPending || optOut.isPending;
  const allow = () =>
    optIn.mutate(storeId, { onSuccess: () => setDecision("allowed") });
  const deny = () =>
    optOut.mutate(storeId, { onSuccess: () => setDecision("denied") });
  const failed = optIn.isError || optOut.isError;

  return (
    <Shell>
      <Card>
        <AnimatePresence mode="wait">
          {decision ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div
                className={`mx-auto grid h-14 w-14 place-items-center rounded-full text-2xl text-white ${
                  decision === "allowed" ? "bg-mint-500" : "bg-gray-500"
                }`}
              >
                {decision === "allowed" ? "✓" : "✕"}
              </div>
              <h1 className="font-display mt-4 text-2xl font-bold">
                {decision === "allowed"
                  ? `${store.name} can now see your interests`
                  : `${store.name} gets nothing`}
              </h1>
              <p className="mt-3 text-gray-600 dark:text-gray-300">
                {decision === "allowed"
                  ? "You can take this back any time from Data Sharing in your dashboard. You can close this tab and go back to the shop."
                  : "The store will keep showing you its normal pages. You can change your mind from your dashboard."}
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  onClick={() => window.close()}
                  className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Close this tab
                </button>
                <Link
                  to="/dashboard/user"
                  className="rounded-full border border-gray-300 px-5 py-2.5 text-sm font-semibold hover:border-gray-900 dark:border-gray-600"
                >
                  Open dashboard
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div key="ask" exit={{ opacity: 0, y: -8 }}>
              <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                Connect with Tapiro
              </p>
              <h1 className="font-display mt-2 text-3xl leading-tight font-bold">
                {alreadyAllowed
                  ? `${store.name} already has access`
                  : `${store.name} wants to personalise your shopping`}
              </h1>

              <div className="mt-6 rounded-2xl bg-gray-50 p-4 dark:bg-gray-900/40">
                <p className="text-sm font-semibold">
                  What {store.name} would see
                </p>
                {topInterests.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {topInterests.map((c, i) => (
                      <li key={c.id}>
                        <div className="flex justify-between text-sm">
                          <span>{c.name}</span>
                          <span className="text-gray-500 tabular-nums">
                            {Math.round(c.score * 100)}%
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700">
                          <motion.div
                            className="h-full rounded-full bg-blue-600"
                            initial={{ width: 0 }}
                            animate={{ width: `${c.score * 100}%` }}
                            transition={{ delay: i * 0.06 }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                    You don't have any interests yet, so there'd be nothing to
                    share until you shop or add some.
                  </p>
                )}
                <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                  Interest scores only. Not your name, phone, age or the list of
                  things you bought. It can also send Tapiro your purchases and
                  searches from its own shop so your profile stays current.
                </p>
              </div>

              {!sharingOn && (
                <p className="mt-4 rounded-2xl bg-orange-50 p-3 text-sm text-orange-900">
                  Data sharing is switched off for your account, so no store
                  gets anything even if you allow it here. Turn it on in your
                  dashboard settings first.
                </p>
              )}

              {failed && (
                <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-900">
                  That didn't save. Please try again.
                </p>
              )}

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <button
                  disabled={busy}
                  onClick={deny}
                  className="rounded-full border border-gray-300 px-5 py-3 font-semibold transition hover:border-gray-900 disabled:opacity-50 dark:border-gray-600"
                >
                  {alreadyAllowed ? "Take access back" : "Don't allow"}
                </button>
                <button
                  disabled={busy || alreadyAllowed}
                  onClick={allow}
                  className="rounded-full bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {alreadyAllowed ? "Allowed" : `Allow ${store.name}`}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </Shell>
  );
}
