import { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { UserEmailModal } from "./components/UserEmailModal";
import { ApiKeyModal } from "./components/ApiKeyModal"; // Import ApiKeyModal
import { SearchBar } from "./components/SearchBar";
import { ProductList } from "./components/ProductList"; // Import ProductList
import { sampleProducts, Product } from "./data/products"; // Import products and type

// Define PreferenceItem structure based on your API response (#preference_retrieval.md)
interface PreferenceItem {
  category: string; // Category ID
  score: number; // 0.0 to 1.0
  attributes?: Record<string, Record<string, number>>; // Optional attribute preferences
}

// Define UserPreferences structure based on API response
interface UserPreferences {
  userId: string;
  preferences: PreferenceItem[];
  updatedAt: string;
}

// --- NEW: Define types for simulated purchase data ---
interface SimulatedPurchaseItem {
  sku: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  attributes: Record<string, string | number | boolean>; // Or a more specific type if attributes have a consistent structure
}

interface SimulatedPurchaseEntry {
  timestamp: string; // ISO 8601 format
  items: SimulatedPurchaseItem[];
  totalValue: number;
}
// --- END NEW: Define types ---

// Simple map for category IDs to names for the demo
const categoryNameMap: Record<string, string> = {
  "100": "Electronics",
  "101": "Mobile Phones",
  "102": "Laptops",
  "103": "Tablets",
  "104": "Wearables",
  "105": "Audio Devices",
  "200": "Fashion",
  "201": "Apparel",
  "202": "Footwear",
  "300": "Home Goods",
  "301": "Furniture",
  "302": "Kitchenware",
  "303": "Gardening",
  "304": "Home Improvement",
  "400": "Beauty & Personal Care",
  "401": "Skincare",
  "402": "Makeup",
  "500": "Media",
  "501": "Books",
  "502": "Movies & Music",
  "600": "Health & Wellness",
  "601": "Vitamins & Supplements",
  "602": "Personal Care",
  "700": "Toys & Kids",
  "701": "Baby Gear",
  "702": "Kids Clothing",
  "800": "Office Supplies",
  "801": "Stationery",
  "802": "Business Wear",
  "900": "Gaming",
  "1000": "Travel",
  "1100": "Grocery",
  "1101": "Pantry Goods",
  "1200": "Jewelry & Watches",
  "1300": "Gifts",
  "1400": "Software",
};

// --- NEW: Products designed to trigger demographic inference ---
const demographicTriggerProducts: Product[] = [
  {
    id: "sim-p1",
    name: "Organic Baby Food Variety Pack",
    price: 25,
    imageUrl: "/products/apples.webp", // Placeholder image
    categoryId: "701", // Baby Gear
    attributes: { type: "food", dietary_preference: "organic" },
    description: "A selection of organic purees for infants.",
  },
  {
    id: "sim-p2",
    name: "Luxury Wedding Anniversary Gift Basket",
    price: 75,
    imageUrl: "/products/giftbasket.webp", // Placeholder image
    categoryId: "1300", // Gifts
    attributes: { occasion: "anniversary", recipient: "couple" },
    description: "Perfect for celebrating a wedding anniversary.",
  },
  {
    id: "sim-p3",
    name: "University Student Textbook: Advanced Statistics",
    price: 120,
    imageUrl: "/products/fictionnoval.webp", // Placeholder image
    categoryId: "501", // Books
    attributes: { genre: "academic", subject: "statistics" },
    description: "Required textbook for university-level statistics course.",
  },
  {
    id: "sim-p4",
    name: "Men's Classic Leather Wallet",
    price: 45,
    imageUrl: "/products/tshirt.webp", // Placeholder image, replace with actual if available
    categoryId: "201", // Apparel (could be accessories)
    attributes: { type: "wallet", gender: "men", material: "leather" },
    description: "A stylish and durable leather wallet for men.",
  },
  {
    id: "sim-p5",
    name: "Women's Floral Print Summer Dress",
    price: 60,
    imageUrl: "/products/tshirt.webp", // Placeholder image, replace with actual if available
    categoryId: "201", // Apparel
    attributes: { type: "dress", gender: "women", season: "summer" },
    description: "A light and airy floral dress for women.",
  },
  {
    id: "sim-p6",
    name: "Professional Business Laptop Bag",
    price: 80,
    imageUrl: "/products/suitecase.webp", // Placeholder image
    categoryId: "800", // Office Supplies (or a more specific category if available)
    attributes: { type: "bag", use: "business", material: "nylon" },
    description:
      "A durable and professional bag for carrying laptops and documents.",
  },
  {
    id: "sim-p7",
    name: "Newborn Baby Essentials Set (Diapers, Wipes, Onesies)",
    price: 55,
    imageUrl: "/products/genpens.webp", // Placeholder image
    categoryId: "701", // Baby Gear
    attributes: { type: "newborn_set", contents: "diapers_wipes_onesies" },
    description: "A complete starter set for a newborn baby.",
  },
];
// --- END NEW: Products ---

function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null); // State for API Key
  const [isEmailModalOpen, setIsEmailModalOpen] = useState<boolean>(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false); // State for API Key Modal
  const [searchQuery, setSearchQuery] = useState<string>("");
  // --- Product and Preference State ---
  const [allProducts] = useState<Product[]>(sampleProducts); // Keep original list
  const [displayedProducts, setDisplayedProducts] =
    useState<Product[]>(sampleProducts); // Products to show (filtered/sorted)
  const [preferences, setPreferences] = useState<PreferenceItem[] | null>(null);
  const [isLoadingPrefs, setIsLoadingPrefs] = useState<boolean>(false);
  const [isSimulatingData, setIsSimulatingData] = useState<boolean>(false); // --- NEW: Loading state for simulation ---
  const [apiError, setApiError] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  // Set when the Store API says this shopper hasn't allowed Mercato
  const [noConsent, setNoConsent] = useState(false);
  // From GET /store: who this API key belongs to and its Connect link
  const [connectUrl, setConnectUrl] = useState<string | null>(null);
  const [log, setLog] = useState<
    { id: number; method: string; path: string; status: number }[]
  >([]);
  const pushLog = (method: string, path: string, status: number) =>
    setLog((l) =>
      [{ id: Date.now() + Math.random(), method, path, status }, ...l].slice(
        0,
        12
      )
    );
  const [apiSuccessMessage, setApiSuccessMessage] = useState<string | null>(
    null
  );

  // Get API details from environment variables (only URL now)
  const apiUrl = import.meta.env.VITE_STORE_API_URL || "http://localhost:3001";

  // --- Effects ---
  useEffect(() => {
    // The public demo build can supply a demo key and user so visitors
    // don't need their own store account
    const storedApiKey = import.meta.env.VITE_DEMO_API_KEY;
    if (storedApiKey) {
      setApiKey(storedApiKey);
      // Then check for stored Email
      const storedEmail =
        localStorage.getItem("tapiroDemoUserEmail") ||
        import.meta.env.VITE_DEMO_USER_EMAIL;
      if (storedEmail) {
        setUserEmail(storedEmail);
      } else {
        setIsEmailModalOpen(true); // Open email modal if API key exists but email doesn't
      }
    } else {
      setIsApiKeyModalOpen(true); // Open API key modal if it's not stored
    }
  }, []);

  // Ask the Store API which store this key belongs to, for the Connect link
  useEffect(() => {
    if (!apiKey) return;
    fetch(`${apiUrl}/store`, { headers: { "X-API-Key": apiKey } })
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => setConnectUrl(info?.connectUrl ?? null))
      .catch(() => setConnectUrl(null));
  }, [apiKey, apiUrl]);

  // Coming back from the Tapiro tab? Ask again, so allowing or revoking
  // access there shows up here without a reload
  useEffect(() => {
    if (!userEmail || !apiKey) return;
    const onFocus = () => {
      if (document.visibilityState === "visible") fetchPreferences(userEmail);
    };
    document.addEventListener("visibilitychange", onFocus);
    return () => document.removeEventListener("visibilitychange", onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userEmail, apiKey]);

  // Fetch preferences when userEmail and apiKey change
  useEffect(() => {
    if (userEmail && apiKey) {
      // Check for both email and apiKey
      fetchPreferences(userEmail);
    } else {
      // Reset when email or apiKey is cleared
      setPreferences(null);
      setDisplayedProducts(allProducts); // Show default order
      setApiError(null);
      setApiSuccessMessage(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userEmail, apiKey]); // Dependency on userEmail and apiKey

  // Filter/Sort products based on preferences and search query
  useEffect(() => {
    let filtered = [...allProducts];

    // Basic search filtering (client-side)
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(lowerQuery) ||
          p.description?.toLowerCase().includes(lowerQuery) ||
          p.categoryId.includes(lowerQuery)
      );
    }

    // Sort by preference score if preferences are loaded
    if (preferences && preferences.length > 0) {
      const getScore = (product: Product): number => {
        const categoryPreference = preferences.find((p) => {
          const prefCat = p.category;
          const prodCat = product.categoryId;
          // Match if exact, or if prefCat is a prefix of prodCat AND
          // (lengths are same OR the char in prodCat after prefCat prefix is not '0' - heuristic for demo)
          return (
            prodCat.startsWith(prefCat) &&
            (prodCat.length === prefCat.length ||
              (prefCat.length < prodCat.length &&
                prodCat.charAt(prefCat.length) !== "0"))
          );
        });

        if (!categoryPreference) {
          return 0; // No preference for this category
        }

        let score = categoryPreference.score; // Base score from category

        // Add bonus for attribute matches
        if (product.attributes && categoryPreference.attributes) {
          let attributeBonus = 0;
          let matchingAttributes = 0;
          const prefAttributes = categoryPreference.attributes;

          for (const attrKey in product.attributes) {
            const productAttrValue = String(
              product.attributes[attrKey]
            ).toLowerCase();
            if (prefAttributes[attrKey]) {
              // Check if the specific product attribute value has a score
              if (prefAttributes[attrKey][productAttrValue]) {
                attributeBonus += prefAttributes[attrKey][productAttrValue]; // Add the specific attribute value's score
                matchingAttributes++;
              } else {
                // If the exact value isn't scored, check if the attribute key itself has a general preference
                // This handles cases where preference is for "brand: Apple" but product has "brand: Apple, color: Red"
                // and "brand" itself might have a score in preferences if not specific value.
                // For simplicity, let's assume if the attribute key (e.g., "brand") exists in preferences, it's a partial match.
                // A more complex logic could assign a smaller bonus here.
                // For now, we only reward exact value matches from prefAttributes.
              }
            }
          }
          // Normalize bonus by number of matching attributes to avoid overly penalizing products with many attributes
          if (matchingAttributes > 0) {
            // Example: Add average bonus of matched attributes.
            // You might want a different logic, e.g., sum of bonuses, or cap the bonus.
            score += attributeBonus / matchingAttributes;
          }
        }
        return score;
      };
      filtered.sort((a, b) => getScore(b) - getScore(a));
    }

    setDisplayedProducts(filtered);
  }, [allProducts, preferences, searchQuery]); // Re-run when these change

  // --- Handlers ---
  const handleEmailSubmit = (email: string) => {
    setUserEmail(email);
    setIsEmailModalOpen(false);
    if (email) {
      localStorage.setItem("tapiroDemoUserEmail", email);
    } else {
      localStorage.removeItem("tapiroDemoUserEmail");
    }
  };

  const handleApiKeySubmit = (key: string) => {
    setApiKey(key);
    setIsApiKeyModalOpen(false);
    // The key stays in memory only. Storing it in localStorage would leave
    // a store's secret readable by any script on this origin.
    // After setting API key, check if we need to ask for email
    if (!userEmail) {
      const storedEmail = localStorage.getItem("tapiroDemoUserEmail");
      if (!storedEmail) {
        setIsEmailModalOpen(true);
      } else {
        setUserEmail(storedEmail);
      }
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // Submit search data if user and key are set
    if (userEmail && apiKey && query) {
      submitSearchData(userEmail, query);
    }
  };

  const handleProductClick = (product: Product) => {
    console.log(`Product clicked (View): ${product.name}`);
    if (userEmail && apiKey) {
      submitInteractionData(userEmail, "view", product);
    }
  };

  const handlePurchaseClick = (product: Product) => {
    console.log(`Product purchased: ${product.name}`);
    if (userEmail && apiKey) {
      submitInteractionData(userEmail, "purchase", product);
    }
  };

  // --- NEW: Handler for Simulate Bulk Data ---
  const handleSimulateBulkData = async () => {
    if (!userEmail || !apiKey) {
      setApiError("Please set User Email and API Key before simulating data.");
      if (!apiKey) setIsApiKeyModalOpen(true);
      else if (!userEmail) setIsEmailModalOpen(true);
      return;
    }

    setIsSimulatingData(true);
    setApiSuccessMessage(null);
    setApiError(null);

    const allPurchaseEntries: SimulatedPurchaseEntry[] = [];
    const numMonths = 6;
    const purchasesPerWeekMin = 1;
    const purchasesPerWeekMax = 3;
    const itemsPerPurchaseMin = 1;
    const itemsPerPurchaseMax = 3;
    const today = new Date();

    // --- Define focused product pools ---
    const kidsTriggerProducts = demographicTriggerProducts.filter(
      (p) => ["sim-p1", "sim-p7"].includes(p.id) // Organic Baby Food, Newborn Essentials
    );
    const marriedTriggerProducts = demographicTriggerProducts.filter(
      (p) => p.id === "sim-p2" // Luxury Wedding Anniversary Gift Basket
    );
    const maleTriggerProducts = demographicTriggerProducts.filter(
      (p) => p.id === "sim-p4" // Men's Classic Leather Wallet
    );
    const femaleTriggerProducts = demographicTriggerProducts.filter(
      (p) => p.id === "sim-p5" // Women's Floral Print Summer Dress
    );

    const highlyTargetedProducts = Array.from(
      new Set([
        ...kidsTriggerProducts,
        ...marriedTriggerProducts,
        ...maleTriggerProducts,
        ...femaleTriggerProducts,
      ])
    );

    // Products for general variety, excluding those already in highlyTargetedProducts
    const varietyPool = [
      ...sampleProducts,
      ...demographicTriggerProducts.filter(
        (p) => !highlyTargetedProducts.find((ht) => ht.id === p.id)
      ),
    ];

    // Fallback pool, same as original
    const combinedProductPool = [
      ...sampleProducts,
      ...demographicTriggerProducts,
    ];
    // --- End focused product pools ---

    for (let week = 0; week < numMonths * 4; week++) {
      const purchasesThisWeek =
        Math.floor(
          Math.random() * (purchasesPerWeekMax - purchasesPerWeekMin + 1)
        ) + purchasesPerWeekMin;
      for (let p = 0; p < purchasesThisWeek; p++) {
        const simDate = new Date(today);
        simDate.setDate(
          today.getDate() - week * 7 - Math.floor(Math.random() * 7)
        ); // Random day within the target week
        simDate.setHours(
          Math.floor(Math.random() * 24),
          Math.floor(Math.random() * 60),
          Math.floor(Math.random() * 60)
        );

        const purchaseItems: SimulatedPurchaseItem[] = [];
        let totalValue = 0;
        const numItems =
          Math.floor(
            Math.random() * (itemsPerPurchaseMax - itemsPerPurchaseMin + 1)
          ) + itemsPerPurchaseMin;

        for (let i = 0; i < numItems; i++) {
          let productToPurchase: Product;
          const randomChoice = Math.random();

          // 70% chance to pick a product focused on kids, marriage, or gender
          if (randomChoice < 0.7 && highlyTargetedProducts.length > 0) {
            productToPurchase =
              highlyTargetedProducts[
                Math.floor(Math.random() * highlyTargetedProducts.length)
              ];
          }
          // 30% chance for a product from the general variety pool
          else {
            if (varietyPool.length > 0) {
              productToPurchase =
                varietyPool[Math.floor(Math.random() * varietyPool.length)];
            } else if (highlyTargetedProducts.length > 0) {
              // Fallback if variety pool is empty
              productToPurchase =
                highlyTargetedProducts[
                  Math.floor(Math.random() * highlyTargetedProducts.length)
                ];
            } else if (combinedProductPool.length > 0) {
              // Absolute fallback
              productToPurchase =
                combinedProductPool[
                  Math.floor(Math.random() * combinedProductPool.length)
                ];
            } else {
              console.error("CRITICAL: No products available for simulation!");
              // If this happens, the simulation might generate empty purchases or fail.
              // Consider adding a default placeholder product or stopping simulation.
              // For now, we'll let it proceed, but it indicates a setup issue.
              continue; // Skip this item if no product can be selected
            }
          }

          purchaseItems.push({
            sku: productToPurchase.id,
            name: productToPurchase.name,
            category: productToPurchase.categoryId,
            price: productToPurchase.price,
            quantity: 1,
            attributes: productToPurchase.attributes || {},
          });
          totalValue += productToPurchase.price;
        }

        if (purchaseItems.length > 0) {
          allPurchaseEntries.push({
            timestamp: simDate.toISOString(),
            items: purchaseItems,
            totalValue: totalValue,
          });
        }
      }
    }

    if (allPurchaseEntries.length === 0) {
      setApiError("No purchase entries generated for simulation.");
      setIsSimulatingData(false);
      return;
    }

    const payload = {
      email: userEmail,
      dataType: "purchase",
      entries: allPurchaseEntries,
      metadata: { source: "demo-bulk-simulation" },
    };

    console.log(`Simulating ${allPurchaseEntries.length} purchase entries...`);
    const result = await makeApiCall("/users/data", "POST", payload, true);

    if (result.success) {
      setApiSuccessMessage(
        `Successfully submitted ${allPurchaseEntries.length} simulated purchase entries. Analytics and demographics will update shortly.`
      );
      // Optionally, trigger a refetch of preferences or analytics data
      // await fetchPreferences(userEmail);
    } else {
      // Error is set by makeApiCall
    }
    setIsSimulatingData(false);
  };
  // --- END NEW: Handler ---

  // --- API Call Functions ---
  const makeApiCall = async (
    endpoint: string,
    method: "GET" | "POST",
    body?: unknown,
    showSuccess = false // Flag to show success message
  ): Promise<{
    success: boolean;
    data?: unknown;
    error?: string;
    status?: number;
  }> => {
    setIsLoadingPrefs(method === "GET"); // Only show loading for GET for now
    setApiError(null);
    setApiSuccessMessage(null);

    if (!apiKey || !apiUrl) {
      // Check apiKey from state
      const errorMsg = !apiUrl
        ? "API URL is missing."
        : "API Key is missing. Please set it.";
      setApiError(errorMsg);
      setIsApiKeyModalOpen(!apiKey); // Re-open modal if key is missing
      return { success: false, error: errorMsg };
    }

    let lastStatus: number | undefined;
    try {
      const response = await fetch(`${apiUrl}${endpoint}`, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": apiKey, // Use apiKey from state
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const responseData = await response.json().catch(() => null);
      lastStatus = response.status;
      pushLog(method, endpoint.replace(/\/users\/[^/]+/, "/users/…"), response.status);

      if (!response.ok) {
        const errorMessage =
          responseData?.message ||
          response.statusText ||
          `HTTP error ${response.status}`;
        // If unauthorized, prompt for API key again
        if (response.status === 401) {
          setApiError(`API Error: ${errorMessage}. Please check your API Key.`);
          setApiKey(null);
          setIsApiKeyModalOpen(true);
        } else {
          setApiError(`API Error: ${errorMessage}`);
        }
        throw new Error(errorMessage);
      }

      if (showSuccess) {
        setApiSuccessMessage(
          responseData?.message ||
            `${method} request successful (Status: ${response.status})`
        );
        // Auto-clear success message after a few seconds
        setTimeout(() => setApiSuccessMessage(null), 3000);
      }
      return { success: true, data: responseData, status: response.status };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "An unknown error occurred";
      console.error(`API call failed: ${message}`);
      // Error is already set in the try block for specific cases like 401
      if (!apiError) {
        // Avoid overwriting specific errors
        setApiError(`API Error: ${message}`);
      }
      return { success: false, error: message, status: lastStatus };
    } finally {
      setIsLoadingPrefs(false);
    }
  };

  const fetchPreferences = async (email: string) => {
    // No need to check apiKey here, makeApiCall does it
    const result = await makeApiCall(
      `/users/${encodeURIComponent(email)}/preferences`,
      "GET"
    );
    setNoConsent(result.status === 403);
    if (result.status === 403) {
      // Not an error: this shopper simply hasn't allowed Mercato yet
      setApiError(null);
    }
    if (result.success && result.data) {
      // Assuming result.data matches the UserPreferences structure
      const prefsData = result.data as UserPreferences;
      setPreferences(prefsData.preferences || []);
    } else {
      // Error is set by makeApiCall
      setPreferences(null); // Clear prefs on error
    }
  };

  // Generic function to submit interaction data (view, search, purchase etc.)
  // NOTE: Your current API expects 'purchase' or 'search'. We might need a 'view' type later.
  // For now, let's adapt 'search' for views and searches.
  const submitInteractionData = async (
    email: string,
    dataType: "search" | "purchase" | "view",
    data: Product | string
  ) => {
    if (!email || !apiKey) return; // Check apiKey here too

    let payload;
    const timestamp = new Date().toISOString();

    if (dataType === "view" && typeof data === "object") {
      // Adapt 'view' to fit the 'search' structure for now, or create a generic event structure
      // Option 1: Send as 'search' with product details in query/metadata
      payload = {
        email: email,
        dataType: "search", // Using 'search' for now
        entries: [
          {
            timestamp: timestamp,
            query: `viewed: ${data.name}`, // Indicate view in query
            category: data.categoryId, // Include category
            // Potentially add clicked item ID if API supports it
          },
        ],
        metadata: { source: "demo-store-view", productId: data.id },
      };
    } else if (dataType === "search" && typeof data === "string") {
      payload = {
        email: email,
        dataType: "search",
        entries: [
          {
            timestamp: timestamp,
            query: data,
            // category: 'optional_category_if_known'
          },
        ],
        metadata: { source: "demo-store-search" },
      };
    } else if (dataType === "purchase" && typeof data === "object") {
      payload = {
        email: email,
        dataType: "purchase",
        entries: [
          {
            timestamp: timestamp,
            items: [
              {
                sku: data.id, // Use product ID as SKU
                name: data.name,
                category: data.categoryId,
                price: data.price,
                quantity: 1, // Assume quantity 1 for demo
                attributes: data.attributes,
              },
            ],
            totalValue: data.price, // Assume single item purchase
          },
        ],
        metadata: { source: "demo-store-purchase" },
      };
    } else {
      console.warn("Invalid data type or data for submission");
      return;
    }

    // Make the API call, show success message briefly
    await makeApiCall("/users/data", "POST", payload, true);
    // Optionally: Refetch preferences immediately after submission?
    // await fetchPreferences(email);
  };

  // Specific handler for search submission
  const submitSearchData = (email: string, query: string) => {
    submitInteractionData(email, "search", query);
  };

  // --- Recommended Product IDs ---
  const recommendedProductIds = useMemo(() => {
    const ids = new Map<string, "high" | "medium">(); // Changed to Map
    if (preferences && preferences.length > 0 && displayedProducts.length > 0) {
      // Get scores for all currently displayed products
      const productScores = displayedProducts.map((product) => {
        const categoryPreference = preferences.find((p) => {
          const prefCat = p.category;
          const prodCat = product.categoryId;
          return (
            prodCat.startsWith(prefCat) &&
            (prodCat.length === prefCat.length ||
              (prefCat.length < prodCat.length &&
                prodCat.charAt(prefCat.length) !== "0"))
          );
        });
        if (!categoryPreference) return { id: product.id, score: 0 };

        let score = categoryPreference.score;
        if (product.attributes && categoryPreference.attributes) {
          let attributeBonus = 0;
          let matchingAttributes = 0;
          const prefAttributes = categoryPreference.attributes;
          for (const attrKey in product.attributes) {
            const productAttrValue = String(
              product.attributes[attrKey]
            ).toLowerCase();
            if (
              prefAttributes[attrKey] &&
              prefAttributes[attrKey][productAttrValue]
            ) {
              attributeBonus += prefAttributes[attrKey][productAttrValue];
              matchingAttributes++;
            }
          }
          if (matchingAttributes > 0) {
            score += attributeBonus / matchingAttributes; // Average bonus
          }
        }
        return { id: product.id, score };
      });

      // Sort products by score to find the top ones
      productScores.sort((a, b) => b.score - a.score);

      // Recommend top N products or products above a certain score threshold
      const highRecommendationThreshold = 0.6; // Existing threshold for strong recommendation
      const mediumRecommendationThreshold = 0.1; // New threshold for medium recommendation

      productScores.forEach((ps) => {
        if (ps.score > highRecommendationThreshold) {
          ids.set(ps.id, "high");
        } else if (ps.score > mediumRecommendationThreshold) {
          ids.set(ps.id, "medium");
        }
      });

      // If no products are above the high threshold, ensure top products with medium score are still captured
      // This part might need adjustment based on desired behavior if you want to *only* show medium if no high,
      // or if the above loop already covers it. The current logic will add 'medium' if score is > 0.1 and <= 0.6.

      // Example: If you want to ensure at least one medium recommendation if no high ones exist
      // and the top product has a score > 0.1
      if (
        ids.size === 0 &&
        productScores.length > 0 &&
        productScores[0].score > mediumRecommendationThreshold
      ) {
        // This check is somewhat redundant if the loop above correctly sets 'medium'
        // but can be kept if specific fallback logic is needed.
        // For simplicity, the loop above should handle it.
        // Let's refine the fallback: if no 'high' recommendations, and top product is 'medium'
        let hasHighRecommendation = false;
        ids.forEach((level) => {
          if (level === "high") hasHighRecommendation = true;
        });

        if (
          !hasHighRecommendation &&
          productScores.length > 0 &&
          productScores[0].score > mediumRecommendationThreshold &&
          productScores[0].score <= highRecommendationThreshold
        ) {
          // This ensures if there are ONLY medium recommendations, the top ones are still recommended.
          // The main loop already handles this, so this specific block might be redundant
          // unless you want to *force* a recommendation if nothing meets 'high'.
          // For now, the primary loop is sufficient.
        }
      }
    }
    return ids;
  }, [preferences, displayedProducts]); // Recalculate when preferences or displayed products change

  // Helper to display API Key (show prefix only for brevity/security)
  const displayApiKey = apiKey ? `${apiKey.substring(0, 8)}…` : "Not set";
  const personalised = !!preferences && preferences.length > 0;

  return (
    <div className="min-h-screen bg-white text-stone-900">
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onSubmit={handleApiKeySubmit}
        currentApiKey={apiKey}
      />
      <UserEmailModal
        isOpen={isEmailModalOpen && !isApiKeyModalOpen}
        onSubmit={handleEmailSubmit}
      />

      {/* Strip that explains what this site is */}
      <div className="bg-tapiro px-4 py-2 text-center text-[13px] text-white">
        A pretend shop wired to the Tapiro API.{" "}
        {userEmail ? (
          <>
            Shopping as <span className="font-semibold">{userEmail}</span>.
          </>
        ) : (
          "Pick a shopper to personalise it."
        )}{" "}
        <button
          onClick={() => setPanelOpen(true)}
          className="underline underline-offset-2 hover:no-underline"
        >
          See what Tapiro sent back
        </button>
      </div>

      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <a href="/" className="font-serif text-3xl leading-none text-forest">
            Mercato
          </a>
          <div className="hidden flex-1 md:block">
            <SearchBar onSearch={handleSearch} initialQuery={searchQuery} />
          </div>
          <button
            onClick={() => setPanelOpen(true)}
            className="ml-auto flex items-center gap-2 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium transition hover:border-stone-900 md:ml-0"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                preferences && preferences.length > 0
                  ? "bg-emerald-500"
                  : apiError
                  ? "bg-orange-500"
                  : "bg-stone-300"
              }`}
            />
            Tapiro panel
          </button>
        </div>
        <div className="px-4 pb-3 md:hidden">
          <SearchBar onSearch={handleSearch} initialQuery={searchQuery} />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <section className="flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <motion.h1
              key={personalised ? "p" : "n"}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-5xl leading-[1.05] sm:text-6xl"
            >
              {searchQuery
                ? `Results for “${searchQuery}”`
                : personalised
                ? "Sorted for you"
                : "Everything in stock"}
            </motion.h1>
            <p className="mt-3 max-w-lg text-stone-600">
              {personalised
                ? "The order below comes from this shopper's Tapiro profile. Things they like float to the top."
                : "No profile yet, so this is the shop's default order. Buy a few things or run the simulation to give Tapiro something to learn from."}
            </p>
          </div>
          <button
            onClick={handleSimulateBulkData}
            disabled={isSimulatingData || !userEmail || !apiKey}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest/90 disabled:opacity-50"
          >
            {isSimulatingData && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {isSimulatingData
              ? "Sending six months of orders..."
              : "Simulate six months of shopping"}
          </button>
        </section>

        <AnimatePresence>
          {noConsent && userEmail && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-6 flex flex-col gap-4 rounded-2xl border border-tapiro/30 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="flex-1">
                <p className="font-semibold">
                  This shopper hasn't connected Tapiro to Mercato
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  Tapiro answered 403, so Mercato gets no profile and shows its
                  default order. The shopper decides, on Tapiro, whether this
                  shop can see their interests.
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {connectUrl && (
                  <a
                    href={connectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-tapiro px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    Connect with Tapiro
                  </a>
                )}
                <button
                  onClick={() => userEmail && fetchPreferences(userEmail)}
                  className="rounded-full border border-stone-300 px-4 py-2.5 text-sm font-medium hover:border-stone-900"
                >
                  Check again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {(apiError || apiSuccessMessage) && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              role="status"
              className={`mb-6 rounded-2xl px-4 py-3 text-sm ${
                apiError
                  ? "bg-orange-50 text-orange-900"
                  : "bg-emerald-50 text-emerald-900"
              }`}
            >
              {apiError || apiSuccessMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {isLoadingPrefs && !preferences && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-2xl bg-stone-100"
              />
            ))}
          </div>
        )}

        <ProductList
          products={displayedProducts}
          onProductClick={handleProductClick}
          onPurchaseClick={handlePurchaseClick}
          recommendationLevels={recommendedProductIds}
          categoryNameMap={categoryNameMap}
        />
      </main>

      <footer className="border-t border-stone-200 py-8 text-center text-sm text-stone-500">
        Mercato is not a real shop. It exists to show the Tapiro API at work.
      </footer>

      {/* Tapiro side panel */}
      <AnimatePresence>
        {panelOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-stone-900/30 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelOpen(false)}
            />
            <motion.aside
              role="dialog"
              aria-label="Tapiro panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 36 }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
                <p className="font-semibold">What Tapiro knows</p>
                <button
                  onClick={() => setPanelOpen(false)}
                  className="rounded-full px-3 py-1 text-sm text-stone-500 hover:bg-stone-100"
                >
                  Close
                </button>
              </div>

              <div className="space-y-6 px-6 py-6">
                <div className="rounded-2xl bg-stone-50 p-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-stone-500">Shopper</span>
                    <span className="truncate font-medium">
                      {userEmail || "Not set"}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between gap-4">
                    <span className="text-stone-500">API key</span>
                    <span className="font-mono text-xs">{displayApiKey}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => setIsApiKeyModalOpen(true)}
                      className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium hover:border-stone-900"
                    >
                      {apiKey ? "Change key" : "Set key"}
                    </button>
                    <button
                      onClick={() => {
                        setUserEmail(null);
                        localStorage.removeItem("tapiroDemoUserEmail");
                        setIsEmailModalOpen(true);
                        setPanelOpen(false);
                      }}
                      className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium hover:border-stone-900"
                    >
                      {userEmail ? "Change shopper" : "Set shopper"}
                    </button>
                  </div>
                </div>

                {connectUrl && (
                  <a
                    href={connectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-2xl border border-stone-200 p-4 text-sm hover:border-stone-900"
                  >
                    <span className="font-semibold">
                      {noConsent ? "Connect with Tapiro" : "Manage access on Tapiro"}
                    </span>
                    <span className="mt-1 block text-stone-600">
                      Sign in as the demo shopper to allow Mercato or take
                      access back, then press Check again here.
                    </span>
                  </a>
                )}

                <div>
                  <p className="mb-3 text-sm font-semibold">
                    Preferences returned by GET /preferences
                  </p>
                  {preferences && preferences.length > 0 ? (
                    <ul className="space-y-3">
                      {preferences
                        .filter((p) => p.score > 0.1)
                        .sort((a, b) => b.score - a.score)
                        .slice(0, 8)
                        .map((pref, i) => (
                          <li key={pref.category}>
                            <div className="mb-1 flex justify-between text-sm">
                              <span>
                                {categoryNameMap[pref.category] ||
                                  pref.category}
                              </span>
                              <span className="tabular-nums text-stone-500">
                                {(pref.score * 100).toFixed(0)}%
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-stone-100">
                              <motion.div
                                className="h-full rounded-full bg-tapiro"
                                initial={{ width: 0 }}
                                animate={{ width: `${pref.score * 100}%` }}
                                transition={{
                                  delay: i * 0.05,
                                  type: "spring",
                                  stiffness: 140,
                                  damping: 22,
                                }}
                              />
                            </div>
                          </li>
                        ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-stone-500">
                      Nothing yet. Either this shopper has no history, or they
                      haven't allowed this store to read it.
                    </p>
                  )}
                </div>

                <div>
                  <p className="mb-3 text-sm font-semibold">Calls this session</p>
                  {log.length === 0 ? (
                    <p className="text-sm text-stone-500">
                      Every request the shop makes to Tapiro shows up here.
                    </p>
                  ) : (
                    <ul className="space-y-1.5 font-mono text-xs">
                      <AnimatePresence initial={false}>
                        {log.map((l) => (
                          <motion.li
                            key={l.id}
                            layout
                            initial={{ opacity: 0, x: 16 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-2 rounded-lg bg-stone-50 px-3 py-2"
                          >
                            <span
                              className={
                                l.method === "GET"
                                  ? "text-tapiro"
                                  : "text-forest"
                              }
                            >
                              {l.method}
                            </span>
                            <span className="truncate text-stone-600">
                              {l.path}
                            </span>
                            <span
                              className={`ml-auto ${
                                l.status >= 200 && l.status < 300
                                  ? "text-emerald-600"
                                  : "text-orange-600"
                              }`}
                            >
                              {l.status || "ERR"}
                            </span>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
