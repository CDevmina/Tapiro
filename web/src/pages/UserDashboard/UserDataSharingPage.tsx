import React, { useState, useMemo, useEffect } from "react";
import {
  Card,
  List,
  ListItem,
  Button,
  Spinner,
  Alert,
  TextInput, // For search
  Toast, // Added Toast
  ToastToggle, // Added ToastToggle
} from "flowbite-react";
import {
  HiInformationCircle,
  HiOutlineSearch,
  HiCheck, // Added HiCheck
  HiX, // Added HiX
} from "react-icons/hi";
import {
  useStoreConsentLists,
  useOptInToStore,
  useOptOutFromStore,
} from "../../api/hooks/useUserHooks";
// Import the new search hook
import {
  useLookupStores,
  useSearchStores,
} from "../../api/hooks/useStoreHooks";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorDisplay from "../../components/common/ErrorDisplay";
import { StoreBasicInfo } from "../../api/types/data-contracts";

const UserDataSharingPage: React.FC = () => {
  const {
    data: consentLists,
    isLoading: consentLoading,
    error: consentError,
    refetch: refetchConsentLists,
  } = useStoreConsentLists();
  const {
    mutate: optIn,
    isPending: isOptingIn,
    variables: optInVariables, // Get variables for optIn
    reset: resetOptInMutation, // Added reset
  } = useOptInToStore();
  const {
    mutate: optOut,
    isPending: isOptingOut,
    variables: optOutVariables, // Get variables for optOut
    reset: resetOptOutMutation, // Added reset
  } = useOptOutFromStore();

  const [toastInfo, setToastInfo] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (toastInfo) {
      const timer = setTimeout(() => {
        setToastInfo(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toastInfo]);

  // Combine IDs from both lists for lookup
  const storeIdsToLookup = useMemo(() => {
    const ids = new Set<string>();
    (consentLists?.optInStores || []).forEach((id) => ids.add(id));
    (consentLists?.optOutStores || []).forEach((id) => ids.add(id));
    return Array.from(ids);
  }, [consentLists]);

  const {
    data: storeDetails,
    isLoading: storesLoading,
    error: storesError,
  } = useLookupStores(storeIdsToLookup);

  // Map store IDs to names for easy display
  const storeNameMap = useMemo(() => {
    const map = new Map<string, string>();
    storeDetails?.forEach((store: StoreBasicInfo) => {
      map.set(store.storeId, store.name || `Store ID: ${store.storeId}`);
    });
    return map;
  }, [storeDetails]);

  // --- State and Hook for Search ---
  const [searchTerm, setSearchTerm] = useState("");
  const {
    data: searchResults,
    isLoading: searchLoading,
    error: searchError, // Add error handling for search
  } = useSearchStores(searchTerm); // Use the search hook

  // --- Move useMemo hook here, before early returns ---
  const filteredSearchResults = useMemo(() => {
    // Ensure searchResults and consentLists are defined before accessing them
    const existingIds = new Set([
      ...(consentLists?.optInStores || []),
      ...(consentLists?.optOutStores || []),
    ]);
    // Only filter if searchResults is available
    return searchResults?.filter((store) => !existingIds.has(store.storeId));
  }, [searchResults, consentLists]); // Dependencies remain the same

  const handleOptIn = (storeId: string) => {
    optIn(storeId, {
      onSuccess: () => {
        setToastInfo({
          type: "success",
          message: `Successfully opted in to ${storeNameMap.get(storeId) || "store"}.`,
        });
        resetOptInMutation();
        refetchConsentLists(); // Refetch lists to update UI
      },
      onError: (error: Error) => {
        setToastInfo({
          type: "error",
          message:
            error.message ||
            `Failed to opt in to ${storeNameMap.get(storeId) || "store"}.`,
        });
        resetOptInMutation();
      },
    });
  };

  const handleOptOut = (storeId: string) => {
    optOut(storeId, {
      onSuccess: () => {
        setToastInfo({
          type: "success",
          message: `Successfully opted out of ${storeNameMap.get(storeId) || "store"}.`,
        });
        resetOptOutMutation();
        refetchConsentLists(); // Refetch lists to update UI
      },
      onError: (error: Error) => {
        setToastInfo({
          type: "error",
          message:
            error.message ||
            `Failed to opt out of ${storeNameMap.get(storeId) || "store"}.`,
        });
        resetOptOutMutation();
      },
    });
  };

  // --- Loading and Error Checks (Now after the useMemo) ---
  const isLoadingInitial = consentLoading || storesLoading;
  const initialError = consentError || storesError;

  if (isLoadingInitial) {
    return <LoadingSpinner message="Loading sharing settings..." />;
  }

  if (initialError) {
    return (
      <ErrorDisplay
        title="Error Loading Settings"
        message="Could not load data sharing settings."
        error={initialError}
      />
    );
  }

  const isMutating = isOptingIn || isOptingOut;

  return (
    <div className="pt-2">
      {toastInfo && (
        <Toast className="fixed top-5 right-5 z-50">
          <div
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${toastInfo.type === "success" ? "bg-green-100 text-green-500 dark:bg-green-800 dark:text-green-200" : "bg-red-100 text-red-500 dark:bg-red-800 dark:text-red-200"}`}
          >
            {toastInfo.type === "success" ? (
              <HiCheck className="h-5 w-5" />
            ) : (
              <HiX className="h-5 w-5" />
            )}
          </div>
          <div className="ml-3 text-sm font-normal">{toastInfo.message}</div>
          <ToastToggle onDismiss={() => setToastInfo(null)} />
        </Toast>
      )}
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        {/* Opt-In List (Existing) */}
        <Card>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Allowed
          </h3>
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
            These stores can read your interests through the Store API, as long
            as sharing is switched on in Privacy.
          </p>
          {consentLists?.optInStores && consentLists.optInStores.length > 0 ? (
            <List unstyled className="space-y-2">
              {consentLists.optInStores.map((storeId) => (
                <ListItem
                  key={storeId}
                  className="flex items-center justify-between rounded-xl border border-gray-200 p-3 dark:border-gray-700"
                >
                  <span className="font-medium text-gray-900 dark:text-gray-50">
                    {storeNameMap.get(storeId) || `Store ID: ${storeId}`}
                  </span>
                  <Button
                    size="xs"
                    color="red" // Changed from warning to red
                    outline // Added outline prop
                    onClick={() => handleOptOut(storeId)}
                    disabled={isMutating}
                  >
                    {/* Conditional Rendering for Spinner */}
                    {isOptingOut && optOutVariables === storeId ? (
                      <>
                        <Spinner size="xs" className="mr-2" />
                        Blocking...
                      </>
                    ) : (
                      "Block"
                    )}
                  </Button>
                </ListItem>
              ))}
            </List>
          ) : (
            <p className="text-sm text-gray-700 dark:text-gray-300">
              No store can read your profile right now.
            </p>
          )}
        </Card>

        {/* Opt-Out List (Existing) */}
        <Card>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Blocked
          </h3>
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
            These stores get a "no consent" answer every time they ask.
          </p>
          {consentLists?.optOutStores &&
          consentLists.optOutStores.length > 0 ? (
            <List unstyled className="space-y-2">
              {consentLists.optOutStores.map((storeId) => (
                <ListItem
                  key={storeId}
                  className="flex items-center justify-between rounded-xl border border-gray-200 p-3 dark:border-gray-700"
                >
                  <span className="font-medium text-gray-900 dark:text-gray-50">
                    {storeNameMap.get(storeId) || `Store ID: ${storeId}`}
                  </span>
                  <Button
                    size="xs"
                    color="green" // Changed from success to green
                    outline // Added outline prop
                    onClick={() => handleOptIn(storeId)}
                    disabled={isMutating}
                  >
                    {/* Conditional Rendering for Spinner */}
                    {isOptingIn && optInVariables === storeId ? (
                      <>
                        <Spinner size="xs" className="mr-2" />
                        Allowing...
                      </>
                    ) : (
                      "Allow"
                    )}
                  </Button>
                </ListItem>
              ))}
            </List>
          ) : (
            <p className="text-sm text-gray-700 dark:text-gray-300">
              You haven't blocked any stores.
            </p>
          )}
        </Card>
      </div>

      {/* --- Search Stores Section (Uncommented and Implemented) --- */}
      <Card className="mt-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Find a store
        </h3>
        <div className="my-4">
          <TextInput
            icon={HiOutlineSearch}
            placeholder="Type at least 2 letters of a store name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} // Update search term state
          />
        </div>

        {/* Search Loading State */}
        {searchLoading && (
          <div className="flex justify-center py-4">
            <Spinner size="md" />
          </div>
        )}

        {/* Search Error State */}
        {searchError && (
          <Alert color="failure" icon={HiInformationCircle} className="my-4">
            Error searching stores: {searchError.message}
          </Alert>
        )}

        {/* Search Results */}
        {!searchLoading &&
          !searchError &&
          searchTerm.length >= 2 && // Only show results/message if search term is long enough
          filteredSearchResults &&
          filteredSearchResults.length > 0 && (
            <List unstyled className="max-h-60 space-y-2 overflow-y-auto">
              {" "}
              {/* Added max-height and scroll */}
              {filteredSearchResults.map((store) => (
                <ListItem
                  key={store.storeId}
                  className="flex items-center justify-between rounded-xl border border-gray-200 p-3 dark:border-gray-700"
                >
                  <span className="font-medium text-gray-900 dark:text-gray-50">
                    {store.name}
                  </span>
                  {/* Only show Opt-In button for search results */}
                  <Button
                    size="xs"
                    color="green" // Changed from success to green
                    outline // Added outline prop
                    onClick={() => handleOptIn(store.storeId)}
                    disabled={isMutating} // Disable if any mutation is happening
                  >
                    {/* Conditional Rendering for Spinner */}
                    {isOptingIn && optInVariables === store.storeId ? (
                      <>
                        <Spinner size="xs" className="mr-2" />
                        Allowing...
                      </>
                    ) : (
                      "Allow"
                    )}
                  </Button>
                </ListItem>
              ))}
            </List>
          )}

        {/* No Results Message */}
        {!searchLoading &&
          !searchError &&
          searchTerm.length >= 2 && // Only show message if search term is long enough
          (!filteredSearchResults || filteredSearchResults.length === 0) && (
            <p className="py-4 text-center text-gray-600 dark:text-gray-400">
              No new stores found matching "{searchTerm}".
            </p>
          )}
      </Card>
    </div>
  );
};

export default UserDataSharingPage;
