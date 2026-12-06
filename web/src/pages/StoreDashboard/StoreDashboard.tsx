import { useMemo, useState } from "react";
import { Tabs, TabItem } from "flowbite-react";
import {
  HiOutlineKey,
  HiOutlineInformationCircle,
  HiDocumentText,
  HiChartPie,
} from "react-icons/hi";
import { Link } from "react-router";
import {
  useStoreProfile,
  useApiKeys,
  useApiUsageLog,
} from "../../api/hooks/useStoreHooks";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorDisplay from "../../components/common/ErrorDisplay";
// Import the new components
import { ApiKeyManagement } from "./ApiKeyManagement";
import { ApiUsageDashboard } from "./ApiUsageDashboard";
import { Panel, PanelHeader, StatTile } from "../../components/ui/primitives";
import { cx, primaryBtn, secondaryBtn } from "../../components/ui/styles";

export default function StoreDashboard() {
  // --- Data Fetching (Only for Overview) ---
  const {
    data: storeProfile,
    isLoading: profileLoading,
    error: profileError,
  } = useStoreProfile();
  // Fetch keys here ONLY if needed for the overview count.
  // If ApiKeyManagement fetches its own keys, this can be removed
  // if the count isn't strictly needed on the overview tab initially.
  const {
    data: apiKeysData,
    isLoading: keysLoading, // Used for combined loading state
    error: keysError, // Used for combined error state
  } = useApiKeys();

  // --- Memos (Only for Overview) ---
  const activeKeyCount = useMemo(() => {
    return apiKeysData?.filter((key) => key.status === "active").length || 0;
  }, [apiKeysData]);

  // The profile comes straight from Mongo, so the ID is in _id
  const storeId =
    (storeProfile as { _id?: string } | undefined)?._id ||
    storeProfile?.storeId;
  const connectUrl = storeId
    ? `${window.location.origin}/connect/${storeId}`
    : null;
  const [copied, setCopied] = useState(false);
  const usage = useApiUsageLog({ page: 1, limit: 1 });

  // --- Loading and Error States (Combined for initial load) ---
  const isLoading = profileLoading || keysLoading;
  const error = profileError || keysError;

  if (isLoading) {
    return <LoadingSpinner message="Loading store dashboard..." />;
  }

  if (error) {
    return (
      <ErrorDisplay
        title="Failed to load dashboard"
        message="Could not retrieve store information."
        error={error}
      />
    );
  }

  const steps = [
    {
      done: activeKeyCount > 0,
      title: "Create an API key",
      body: "Your site sends it in the X-API-Key header. Keep it on your server.",
    },
    {
      done: (usage.data?.pagination?.totalItems || 0) > 0,
      title: "Make your first call",
      body: "Ask for a shopper's preferences or send a purchase. See the API docs for both.",
    },
    {
      done: false,
      title: "Add a Connect with Tapiro button",
      body: "Shoppers who haven't allowed you yet get a 403. Send them to your Connect link.",
    },
  ];

  return (
    <div className="container mx-auto px-4 pt-6 pb-16 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-gray-50">
            {storeProfile?.name || "Your store"}
          </h1>
          <p className="mt-1 text-gray-700 dark:text-gray-300">
            Keys, usage and the link shoppers use to let you in.
          </p>
        </div>
        <Link to="/api-docs" className={secondaryBtn}>
          <HiDocumentText className="h-4 w-4" aria-hidden />
          API docs
        </Link>
      </div>

      <div className="mt-6">
        <Tabs aria-label="Store dashboard sections" variant="underline">
          <TabItem active title="Overview" icon={HiOutlineInformationCircle}>
            <div className="space-y-6 pt-2">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                <StatTile
                  label="Active API keys"
                  value={activeKeyCount}
                  hint={`${(apiKeysData?.length || 0) - activeKeyCount} revoked`}
                  icon={<HiOutlineKey className="h-5 w-5" />}
                />
                <StatTile
                  label="API calls logged"
                  value={
                    usage.isLoading
                      ? "..."
                      : (usage.data?.pagination?.totalItems ?? 0)
                  }
                  hint="Across all keys"
                  icon={<HiChartPie className="h-5 w-5" />}
                />
                <StatTile
                  label="Last call"
                  value={
                    usage.data?.logs?.[0]?.timestamp
                      ? new Date(
                          usage.data.logs[0].timestamp,
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : "None yet"
                  }
                  hint={
                    usage.data?.logs?.[0]?.endpoint || "Waiting for your site"
                  }
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-5">
                <Panel className="lg:col-span-3">
                  <PanelHeader
                    title="Getting set up"
                    description="Three steps from sign-up to personalised pages."
                  />
                  <ol className="space-y-4">
                    {steps.map((st, i) => (
                      <li key={st.title} className="flex gap-3">
                        <span
                          className={cx(
                            "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold",
                            st.done
                              ? "bg-mint-500 text-gray-950"
                              : "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100",
                          )}
                        >
                          {st.done ? "✓" : i + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-gray-50">
                            {st.title}
                          </p>
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            {st.body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </Panel>

                {connectUrl && (
                  <Panel className="lg:col-span-2">
                    <PanelHeader
                      title="Your Connect with Tapiro link"
                      description={
                        <>
                          Shoppers allow your store here in one click. The Store
                          API also returns it from{" "}
                          <code className="font-mono text-xs">GET /store</code>.
                        </>
                      }
                    />
                    <code className="block truncate rounded-xl bg-gray-100 px-3 py-2.5 font-mono text-sm text-gray-900 dark:bg-gray-950 dark:text-gray-100">
                      {connectUrl}
                    </code>
                    <button
                      type="button"
                      className={cx(primaryBtn, "mt-3 w-full")}
                      onClick={() => {
                        navigator.clipboard.writeText(connectUrl);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                    >
                      {copied ? "Copied" : "Copy link"}
                    </button>
                  </Panel>
                )}
              </div>
            </div>
          </TabItem>

          {/* API Keys Tab - Render the new component */}
          <TabItem title="API Keys" icon={HiOutlineKey}>
            <ApiKeyManagement />
          </TabItem>

          {/* API Usage Tab - Render the new component */}
          <TabItem title="API Usage" icon={HiChartPie}>
            <ApiUsageDashboard />
          </TabItem>

          {/* Add more tabs later (Analytics, etc.) */}
        </Tabs>
      </div>
    </div>
  );
}
