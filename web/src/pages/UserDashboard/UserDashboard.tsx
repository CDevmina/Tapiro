import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { TabItem, Tabs, type TabsRef } from "flowbite-react";
import {
  HiArrowRight,
  HiOutlineChartPie,
  HiOutlineEye,
  HiOutlineSearch,
  HiOutlineShare,
  HiOutlineShieldCheck,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiOutlineViewGrid,
} from "react-icons/hi";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useRecentUserData,
  useSpendingAnalytics,
  useStoreConsentLists,
  useUserPreferences,
  useUserProfile,
} from "../../api/hooks/useUserHooks";
import { useLookupStores } from "../../api/hooks/useStoreHooks";
import { useTaxonomy } from "../../api/hooks/useTaxonomyHooks";
import type {
  PurchaseEntry,
  RecentUserDataEntry,
  SearchEntry,
} from "../../api/types/data-contracts";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorDisplay from "../../components/common/ErrorDisplay";
import { InterestFormModal } from "../../components/auth/InterestFormModal";
import {
  Panel,
  PanelHeader,
  StatTile,
  StrengthBar,
} from "../../components/ui/primitives";
import {
  cx,
  linkBtn,
  primaryBtn,
  secondaryBtn,
} from "../../components/ui/styles";
import {
  SERIES_COLORS,
  categoryLookup,
} from "../../components/preferences/categories";
import UserPreferencesPage from "./UserPreferencesPage";
import UserDataSharingPage from "./UserDataSharingPage";
import UserAnalyticsPage from "./UserAnalyticsPage";

const RANGES = [
  { months: 3, label: "3 months" },
  { months: 6, label: "6 months" },
  { months: 12, label: "12 months" },
] as const;

const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const monthLabel = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return new Date(y, (mo || 1) - 1, 1).toLocaleDateString("en-US", {
    month: "short",
  });
};

const relativeTime = (iso?: string) => {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days < 1) {
    const hours = Math.max(1, Math.floor(diff / 3_600_000));
    return `${hours}h ago`;
  }
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

function startOfRange(months: number) {
  const d = new Date();
  d.setMonth(d.getMonth() - (months - 1), 1);
  return d.toISOString().slice(0, 10);
}

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState(0);
  const tabsRef = useRef<TabsRef>(null);
  const goToTab = (i: number) => tabsRef.current?.setActiveTab(i);
  const [range, setRange] = useState<number>(6);
  const [showQuiz, setShowQuiz] = useState(false);

  const profile = useUserProfile();
  const activity = useRecentUserData({ limit: 5 });
  const spending = useSpendingAnalytics({
    startDate: startOfRange(range),
    endDate: new Date().toISOString().slice(0, 10),
  });
  const consent = useStoreConsentLists();
  const prefs = useUserPreferences();
  const taxonomy = useTaxonomy();

  const allowedIds = useMemo(
    () => consent.data?.optInStores || [],
    [consent.data],
  );
  const storeIds = useMemo(() => {
    const ids = new Set(allowedIds);
    activity.data?.forEach((e) => e.storeId && ids.add(e.storeId));
    return [...ids];
  }, [allowedIds, activity.data]);
  const stores = useLookupStores(storeIds);
  const storeName = useMemo(() => {
    const m = new Map(stores.data?.map((s) => [s.storeId, s.name]) || []);
    return (id?: string) => (id && m.get(id)) || "A store";
  }, [stores.data]);

  const cats = useMemo(
    () => categoryLookup(taxonomy.data?.categories),
    [taxonomy.data],
  );

  const interests = useMemo(() => prefs.data?.preferences || [], [prefs.data]);

  // Interests rolled up to the top-level category, strongest first.
  const tasteBars = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of interests) {
      const top = cats.topLevel(p.category);
      totals.set(top, Math.max(totals.get(top) || 0, p.score));
    }
    return [...totals.entries()]
      .map(([id, score]) => ({ id, name: cats.name(id), score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [interests, cats]);

  // Spending: one stacked bar per month, one colour per top-level category.
  const { chartRows, series, total } = useMemo(() => {
    const seriesSet = new Map<string, number>();
    const rows = (spending.data || []).map((m) => {
      const row: Record<string, number | string> = {
        month: monthLabel(m.month),
      };
      for (const [cat, amount] of Object.entries(m.spending)) {
        const name = cats.name(cats.topLevel(cat));
        row[name] = ((row[name] as number) || 0) + amount;
        seriesSet.set(name, (seriesSet.get(name) || 0) + amount);
      }
      return row;
    });
    const names = [...seriesSet.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([n]) => n);
    const sum = [...seriesSet.values()].reduce((a, b) => a + b, 0);
    return { chartRows: rows, series: names, total: sum };
  }, [spending.data, cats]);

  // Open the quiz for people who haven't told us anything yet.
  useEffect(() => {
    if (prefs.data && (prefs.data.preferences || []).length === 0) {
      setShowQuiz(true);
    }
  }, [prefs.data]);

  const loading =
    profile.isLoading ||
    prefs.isLoading ||
    taxonomy.isLoading ||
    consent.isLoading;
  const error = profile.error || prefs.error || taxonomy.error || consent.error;

  const sharingOn = !!profile.data?.privacySettings?.dataSharingConsent;
  const name =
    profile.data?.username || profile.data?.email?.split("@")[0] || "there";
  const blockedCount = consent.data?.optOutStores?.length || 0;

  return (
    <div className="container mx-auto px-4 pt-6 pb-16 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-gray-50">
            Hi, {name}
          </h1>
          <p className="mt-1 text-gray-700 dark:text-gray-300">
            What stores can see about you, and what they've done with it.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className={secondaryBtn}
            onClick={() => setShowQuiz(true)}
          >
            <HiOutlineSparkles className="h-4 w-4" aria-hidden />
            Retake taste quiz
          </button>
          <Link to="/profile/user" className={secondaryBtn}>
            <HiOutlineShieldCheck className="h-4 w-4" aria-hidden />
            Privacy
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <Tabs
          ref={tabsRef}
          aria-label="Dashboard sections"
          variant="underline"
          onActiveTabChange={setActiveTab}
        >
          <TabItem
            active={activeTab === 0}
            title="Overview"
            icon={HiOutlineViewGrid}
          >
            {activeTab === 0 &&
              (loading ? (
                <LoadingSpinner className="flex min-h-[40vh] items-center justify-center" />
              ) : error ? (
                <ErrorDisplay
                  title="Couldn't load your dashboard"
                  message="Some of your data didn't come back. Refresh to try again."
                  error={error}
                  className="pt-4"
                />
              ) : (
                <div className="space-y-6 pt-2">
                  {!sharingOn && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-500/40 dark:bg-amber-900/25">
                      <div>
                        <p className="font-semibold text-amber-950 dark:text-amber-100">
                          Sharing is switched off
                        </p>
                        <p className="text-sm text-amber-900 dark:text-amber-200">
                          No store can read your interests, even ones you've
                          approved. That's fine if it's what you want.
                        </p>
                      </div>
                      <Link to="/profile/user" className={secondaryBtn}>
                        Change in Privacy
                      </Link>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <StatTile
                      label="Interests"
                      value={interests.length}
                      hint={
                        tasteBars[0]
                          ? `Strongest: ${tasteBars[0].name}`
                          : "None yet"
                      }
                      icon={<HiOutlineSparkles className="h-5 w-5" />}
                    />
                    <StatTile
                      label="Stores allowed"
                      value={allowedIds.length}
                      hint={`${blockedCount} blocked`}
                      icon={<HiOutlineShare className="h-5 w-5" />}
                    />
                    <StatTile
                      label="Sharing"
                      value={
                        <span
                          className={
                            sharingOn ? "text-mint-700 dark:text-mint-400" : ""
                          }
                        >
                          {sharingOn ? "On" : "Off"}
                        </span>
                      }
                      hint={
                        sharingOn
                          ? "Only with stores you allow"
                          : "Nobody sees anything"
                      }
                      icon={<HiOutlineShieldCheck className="h-5 w-5" />}
                    />
                    <StatTile
                      label={`Spent, last ${range} months`}
                      value={spending.isLoading ? "..." : money(total)}
                      hint="At stores using Tapiro"
                      icon={<HiOutlineShoppingBag className="h-5 w-5" />}
                    />
                  </div>

                  <div className="grid gap-6 lg:grid-cols-3">
                    <Panel className="lg:col-span-2">
                      <PanelHeader
                        title="Your taste profile"
                        description="How strongly each area shows up. Stores you allow get this."
                        action={
                          <button
                            type="button"
                            className={linkBtn}
                            onClick={() => goToTab(1)}
                          >
                            Edit{" "}
                            <HiArrowRight className="h-4 w-4" aria-hidden />
                          </button>
                        }
                      />
                      {tasteBars.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center dark:border-gray-600">
                          <p className="text-gray-700 dark:text-gray-300">
                            You haven't told us what you like yet.
                          </p>
                          <button
                            type="button"
                            className={cx(primaryBtn, "mt-4")}
                            onClick={() => setShowQuiz(true)}
                          >
                            Take the 1-minute quiz
                          </button>
                        </div>
                      ) : (
                        <ul className="space-y-4">
                          {tasteBars.map((t) => (
                            <li key={t.id}>
                              <div className="mb-1.5 flex justify-between text-sm">
                                <span className="font-medium text-gray-900 dark:text-gray-50">
                                  {t.name}
                                </span>
                                <span className="text-gray-600 dark:text-gray-400">
                                  {Math.round(t.score * 100)}%
                                </span>
                              </div>
                              <StrengthBar value={t.score} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </Panel>

                    <Panel>
                      <PanelHeader
                        title="Stores with access"
                        action={
                          <button
                            type="button"
                            className={linkBtn}
                            onClick={() => goToTab(2)}
                          >
                            Manage{" "}
                            <HiArrowRight className="h-4 w-4" aria-hidden />
                          </button>
                        }
                      />
                      {allowedIds.length === 0 ? (
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          No store can read your profile. When a shop asks,
                          you'll get a Connect with Tapiro page to say yes or
                          no.
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {allowedIds.map((id) => (
                            <li
                              key={id}
                              className="flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5 dark:bg-gray-900/60"
                            >
                              <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-sm font-bold text-white dark:bg-blue-500">
                                {storeName(id).charAt(0)}
                              </span>
                              <span className="flex-1 font-medium text-gray-900 dark:text-gray-50">
                                {storeName(id)}
                              </span>
                              <span className="bg-mint-100 text-mint-700 dark:bg-mint-700/25 dark:text-mint-100 rounded-full px-2 py-0.5 text-xs font-semibold">
                                Allowed
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </Panel>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-3">
                    <Panel className="lg:col-span-2">
                      <PanelHeader
                        title="Spending by category"
                        description="Purchases stores reported to Tapiro."
                        action={
                          <div
                            role="radiogroup"
                            aria-label="Time range"
                            className="flex rounded-full bg-gray-100 p-1 dark:bg-gray-900"
                          >
                            {RANGES.map((r) => (
                              <button
                                key={r.months}
                                type="button"
                                role="radio"
                                aria-checked={range === r.months}
                                onClick={() => setRange(r.months)}
                                className={cx(
                                  "rounded-full px-3 py-1 text-xs font-semibold transition",
                                  range === r.months
                                    ? "bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-50"
                                    : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100",
                                )}
                              >
                                {r.label}
                              </button>
                            ))}
                          </div>
                        }
                      />
                      {spending.isLoading ? (
                        <LoadingSpinner
                          size="lg"
                          className="flex h-64 items-center justify-center"
                        />
                      ) : chartRows.length === 0 || total === 0 ? (
                        <p className="py-12 text-center text-sm text-gray-700 dark:text-gray-300">
                          No purchases in this period.
                        </p>
                      ) : (
                        <div className="h-72 text-gray-600 dark:text-gray-400">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={chartRows}
                              margin={{ top: 4, right: 4, left: -8, bottom: 0 }}
                            >
                              <CartesianGrid
                                vertical={false}
                                stroke="currentColor"
                                strokeOpacity={0.15}
                              />
                              <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "currentColor", fontSize: 12 }}
                              />
                              <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fill: "currentColor", fontSize: 12 }}
                                tickFormatter={(v) => `$${v}`}
                              />
                              <Tooltip
                                cursor={{
                                  fill: "currentColor",
                                  fillOpacity: 0.06,
                                  stroke: "none",
                                }}
                                // Recharts 3 sorts by name unless told
                                // otherwise; keep the stack order instead.
                                itemSorter={(item) =>
                                  series.indexOf(String(item.dataKey))
                                }
                                formatter={(v) => money(Number(v ?? 0))}
                                contentStyle={{
                                  borderRadius: 12,
                                  border: "1px solid #d8dde9",
                                  fontSize: 13,
                                }}
                              />
                              <Legend
                                itemSorter={(item) =>
                                  series.indexOf(String(item.dataKey))
                                }
                                iconType="circle"
                                wrapperStyle={{ fontSize: 13, paddingTop: 8 }}
                              />
                              {series.map((s, i) => (
                                <Bar
                                  key={s}
                                  dataKey={s}
                                  stackId="spend"
                                  fill={SERIES_COLORS[i % SERIES_COLORS.length]}
                                  radius={
                                    i === series.length - 1 ? [6, 6, 0, 0] : 0
                                  }
                                  maxBarSize={44}
                                />
                              ))}
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </Panel>

                    <Panel>
                      <PanelHeader
                        title="Recent activity"
                        action={
                          <button
                            type="button"
                            className={linkBtn}
                            onClick={() => goToTab(3)}
                          >
                            All <HiArrowRight className="h-4 w-4" aria-hidden />
                          </button>
                        }
                      />
                      <ActivityList
                        entries={activity.data || []}
                        storeName={storeName}
                        loading={activity.isLoading}
                      />
                    </Panel>
                  </div>
                </div>
              ))}
          </TabItem>

          <TabItem
            active={activeTab === 1}
            title="Interests"
            icon={HiOutlineSparkles}
          >
            {activeTab === 1 && (
              <UserPreferencesPage onRetakeQuiz={() => setShowQuiz(true)} />
            )}
          </TabItem>
          <TabItem
            active={activeTab === 2}
            title="Store access"
            icon={HiOutlineShare}
          >
            {activeTab === 2 && <UserDataSharingPage />}
          </TabItem>
          <TabItem
            active={activeTab === 3}
            title="Activity"
            icon={HiOutlineChartPie}
          >
            {activeTab === 3 && <UserAnalyticsPage />}
          </TabItem>
        </Tabs>
      </div>

      <InterestFormModal
        show={showQuiz}
        onClose={() => setShowQuiz(false)}
        existingCount={interests.length}
      />
    </div>
  );
}

function ActivityList({
  entries,
  storeName,
  loading,
}: {
  entries: RecentUserDataEntry[];
  storeName: (id?: string) => string;
  loading: boolean;
}) {
  if (loading)
    return (
      <LoadingSpinner
        size="md"
        className="flex h-32 items-center justify-center"
      />
    );
  if (entries.length === 0)
    return (
      <p className="text-sm text-gray-700 dark:text-gray-300">
        Nothing yet. When a store you allow logs a purchase or search, it shows
        up here.
      </p>
    );

  return (
    <ol className="space-y-4">
      {entries.map((e, i) => {
        const store = storeName(e.storeId);
        const detail = e.details?.[0];
        let Icon = HiOutlineEye;
        let text = `${store} read your interests`;
        if (e.dataType === "purchase") {
          Icon = HiOutlineShoppingBag;
          const items = (detail as PurchaseEntry | undefined)?.items || [];
          const first = items[0]?.name;
          text = first
            ? `Bought ${first}${items.length > 1 ? ` and ${items.length - 1} more` : ""} at ${store}`
            : `Bought something at ${store}`;
        } else if (e.dataType === "search") {
          Icon = HiOutlineSearch;
          const q = (detail as SearchEntry | undefined)?.query;
          text = q ? `Searched "${q}" at ${store}` : `Searched at ${store}`;
        }
        return (
          <li key={e._id || i} className="flex gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200">
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                {text}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {relativeTime(e.entryTimestamp || e.timestamp)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
