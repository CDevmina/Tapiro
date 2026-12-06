import type {
  PreferenceItem,
  TaxonomyCategory,
} from "../../api/types/data-contracts";

/*
 * The taste quiz replaces "pick categories, then tick attribute values".
 * People are better at reacting to real things than at describing
 * themselves in taxonomy terms, so the quiz shows product photos, asks a
 * few plain questions that only appear when they're relevant, and turns
 * the answers into the same PreferenceItem list the API already accepts.
 */

export interface TastePick {
  id: string;
  label: string;
  image: string;
  category: string;
  attributes: Record<string, string>;
}

export const TASTE_PICKS: TastePick[] = [
  {
    id: "phone",
    label: "Flagship phones",
    image: "/taste/iphonex.webp",
    category: "101",
    attributes: { brand: "Apple", os: "iOS" },
  },
  {
    id: "laptop",
    label: "Gaming laptops",
    image: "/taste/gaming-laptop.webp",
    category: "102",
    attributes: { usage_type: "gaming" },
  },
  {
    id: "tablet",
    label: "Tablets for drawing",
    image: "/taste/ipad.webp",
    category: "103",
    attributes: { pen_support: "yes" },
  },
  {
    id: "watch",
    label: "Fitness trackers",
    image: "/taste/smartwatch.webp",
    category: "104",
    attributes: { type: "fitness_tracker" },
  },
  {
    id: "headphones",
    label: "Noise-cancelling headphones",
    image: "/taste/headphones.webp",
    category: "105",
    attributes: { type: "headphones", feature: "noise_cancellation" },
  },
  {
    id: "tee",
    label: "Everyday tees",
    image: "/taste/tshirt.webp",
    category: "201",
    attributes: { type: "t-shirts", occasion: "casual" },
  },
  {
    id: "jeans",
    label: "Denim",
    image: "/taste/jeans.webp",
    category: "201",
    attributes: { type: "jeans", material: "denim" },
  },
  {
    id: "dress",
    label: "Summer dresses",
    image: "/taste/dress.webp",
    category: "201",
    attributes: { type: "dresses" },
  },
  {
    id: "boots",
    label: "Leather boots",
    image: "/taste/boots.webp",
    category: "202",
    attributes: { type: "boots", material: "leather" },
  },
  {
    id: "sneakers",
    label: "Running shoes",
    image: "/taste/sneakers.webp",
    category: "202",
    attributes: { type: "athletic" },
  },
  {
    id: "suit",
    label: "Tailored workwear",
    image: "/taste/suit.webp",
    category: "802",
    attributes: { type: "suit" },
  },
  {
    id: "sofa",
    label: "Modern furniture",
    image: "/taste/sofa.webp",
    category: "301",
    attributes: { type: "sofa" },
  },
  {
    id: "table",
    label: "Solid wood pieces",
    image: "/taste/table.webp",
    category: "301",
    attributes: { material: "wood" },
  },
  {
    id: "coffee",
    label: "Coffee gear",
    image: "/taste/coffee.webp",
    category: "302",
    attributes: { type: "small_appliance" },
  },
  {
    id: "cookware",
    label: "Good cookware",
    image: "/taste/steelpan.webp",
    category: "302",
    attributes: { type: "cookware" },
  },
  {
    id: "garden",
    label: "Gardening",
    image: "/taste/garden-tools.webp",
    category: "303",
    attributes: { type: "tools" },
  },
  {
    id: "drill",
    label: "Power tools",
    image: "/taste/drill.webp",
    category: "304",
    attributes: { type: "power_tool" },
  },
  {
    id: "skincare",
    label: "Skincare",
    image: "/taste/serum.webp",
    category: "401",
    attributes: { type: "serum" },
  },
  {
    id: "makeup",
    label: "Makeup",
    image: "/taste/lipstick.webp",
    category: "402",
    attributes: { type: "lipstick" },
  },
  {
    id: "novel",
    label: "Page-turner novels",
    image: "/taste/novel.webp",
    category: "501",
    attributes: { genre: "mystery" },
  },
  {
    id: "film",
    label: "Sci-fi films",
    image: "/taste/scifi-film.webp",
    category: "502",
    attributes: { genre: "sci_fi" },
  },
  {
    id: "vitamins",
    label: "Vitamins and supplements",
    image: "/taste/vitamin.webp",
    category: "601",
    attributes: {},
  },
  {
    id: "gaming",
    label: "PC gaming",
    image: "/taste/gaming-mouse.webp",
    category: "900",
    attributes: { platform: "pc" },
  },
  {
    id: "travel",
    label: "Travel gear",
    image: "/taste/suitcase.webp",
    category: "1000",
    attributes: { type: "luggage" },
  },
  {
    id: "jewellery",
    label: "Jewellery",
    image: "/taste/necklace.webp",
    category: "1200",
    attributes: { type: "necklace" },
  },
  {
    id: "groceries",
    label: "Organic groceries",
    image: "/taste/apples.webp",
    category: "1100",
    attributes: { dietary_preference: "organic" },
  },
  {
    id: "toys",
    label: "Toys for kids",
    image: "/taste/buildingblocks.webp",
    category: "700",
    attributes: { type: "building_blocks" },
  },
  {
    id: "gifts",
    label: "Gift ideas",
    image: "/taste/giftbasket.webp",
    category: "1300",
    attributes: {},
  },
];

export interface QuizOption {
  value: string;
  label: string;
  hint?: string;
}

export interface QuizQuestion {
  id: string;
  title: string;
  multi: boolean;
  /* Show the question only if one of these categories (or a child) was picked */
  when?: string[];
  /* Which category and attribute an answer lands on. "*" means every picked
     category (or its parent) whose taxonomy lists this attribute value. */
  target: { category: string; attribute: string };
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "budget",
    title: "When you buy something you'll use a lot, you usually...",
    multi: false,
    target: { category: "*", attribute: "price_range" },
    options: [
      { value: "budget", label: "Hunt for the best deal" },
      { value: "mid_range", label: "Look for good value" },
      { value: "premium", label: "Pay more for quality" },
      { value: "luxury", label: "Go for the best there is" },
    ],
  },
  {
    id: "phone_os",
    title: "Which phone are you on?",
    multi: false,
    when: ["100"],
    target: { category: "101", attribute: "os" },
    options: [
      { value: "iOS", label: "iPhone" },
      { value: "Android", label: "Android" },
    ],
  },
  {
    id: "clothing_style",
    title: "How would you describe what you wear?",
    multi: true,
    when: ["200"],
    target: { category: "201", attribute: "style" },
    options: [
      { value: "comfort", label: "Comfort first" },
      { value: "streetwear", label: "Streetwear" },
      { value: "business_casual", label: "Smart casual" },
      { value: "formal_wear", label: "Sharp and formal" },
      { value: "vintage", label: "Vintage" },
      { value: "sustainable", label: "Sustainable brands" },
    ],
  },
  {
    id: "home_style",
    title: "Which home style feels like you?",
    multi: true,
    when: ["300"],
    target: { category: "300", attribute: "style" },
    options: [
      { value: "modern", label: "Modern" },
      { value: "minimalist", label: "Minimalist" },
      { value: "scandinavian", label: "Scandinavian" },
      { value: "rustic", label: "Rustic" },
      { value: "industrial", label: "Industrial" },
      { value: "bohemian", label: "Bohemian" },
    ],
  },
  {
    id: "skin",
    title: "What's your skin like?",
    multi: false,
    when: ["400"],
    target: { category: "401", attribute: "skin_type" },
    options: [
      { value: "dry", label: "Dry" },
      { value: "oily", label: "Oily" },
      { value: "combination", label: "Combination" },
      { value: "sensitive", label: "Sensitive" },
      { value: "normal", label: "No complaints" },
    ],
  },
  {
    id: "books",
    title: "What do you like to read?",
    multi: true,
    when: ["501"],
    target: { category: "501", attribute: "genre" },
    options: [
      { value: "mystery", label: "Mystery" },
      { value: "science_fiction", label: "Sci-fi" },
      { value: "fantasy", label: "Fantasy" },
      { value: "romance", label: "Romance" },
      { value: "biography", label: "Biography" },
      { value: "self_help", label: "Self-help" },
      { value: "business", label: "Business" },
    ],
  },
  {
    id: "films",
    title: "What do you put on for movie night?",
    multi: true,
    when: ["502"],
    target: { category: "502", attribute: "genre" },
    options: [
      { value: "action", label: "Action" },
      { value: "comedy", label: "Comedy" },
      { value: "drama", label: "Drama" },
      { value: "sci_fi", label: "Sci-fi" },
      { value: "horror", label: "Horror" },
      { value: "documentary", label: "Documentaries" },
      { value: "animation", label: "Animation" },
    ],
  },
  {
    id: "gaming",
    title: "Where do you play?",
    multi: true,
    when: ["900"],
    target: { category: "900", attribute: "platform" },
    options: [
      { value: "pc", label: "PC" },
      { value: "playstation", label: "PlayStation" },
      { value: "xbox", label: "Xbox" },
      { value: "nintendo_switch", label: "Switch" },
      { value: "mobile", label: "Phone" },
    ],
  },
  {
    id: "travel",
    title: "What kind of trips do you take?",
    multi: true,
    when: ["1000"],
    target: { category: "1000", attribute: "travel_style" },
    options: [
      { value: "leisure", label: "Holidays" },
      { value: "business", label: "Work trips" },
      { value: "adventure", label: "Adventure" },
      { value: "family", label: "Family trips" },
      { value: "budget", label: "On a budget" },
    ],
  },
];

export type QuizAnswers = Record<string, string[]>;

type CategoryIndex = Map<string, TaxonomyCategory>;

export function indexCategories(categories: TaxonomyCategory[]): CategoryIndex {
  return new Map(categories.map((c) => [c.id, c]));
}

/* The category and every ancestor, child first. */
function lineage(id: string, index: CategoryIndex): string[] {
  const out: string[] = [];
  let cur: string | undefined = id;
  while (cur && !out.includes(cur)) {
    out.push(cur);
    cur = index.get(cur)?.parent_id || undefined;
  }
  return out;
}

function allowsValue(
  index: CategoryIndex,
  category: string,
  attribute: string,
  value: string,
) {
  const attr = index
    .get(category)
    ?.attributes?.find((a) => a.name === attribute);
  return !!attr?.values?.includes(value);
}

export function questionsFor(
  pickedIds: string[],
  index: CategoryIndex,
): QuizQuestion[] {
  const picked = TASTE_PICKS.filter((p) => pickedIds.includes(p.id));
  const touched = new Set(picked.flatMap((p) => lineage(p.category, index)));
  return QUIZ_QUESTIONS.filter((q) => {
    if (q.target.category !== "*" && !index.has(q.target.category))
      return false;
    if (!q.when) return picked.length > 0;
    return q.when.some((c) => touched.has(c));
  });
}

const round = (n: number) => Math.round(n * 100) / 100;

/*
 * Turn picks and answers into preference items.
 * - A picked category scores 0.55 + 0.15 per photo picked in it (max 1).
 * - Its parent gets a weaker 0.35 + 0.1 per picked child, so a store asking
 *   about "Fashion" still hears about someone who only picked "Shoes".
 * - Attributes on a picked photo count 0.8; quiz answers count 0.9, since
 *   people said them outright.
 */
export function buildPreferences(
  pickedIds: string[],
  answers: QuizAnswers,
  categories: TaxonomyCategory[],
): PreferenceItem[] {
  const index = indexCategories(categories);
  const picks = TASTE_PICKS.filter(
    (p) => pickedIds.includes(p.id) && index.has(p.category),
  );

  const direct = new Map<string, number>();
  for (const p of picks)
    direct.set(p.category, (direct.get(p.category) || 0) + 1);

  const prefs = new Map<string, PreferenceItem>();
  const ensure = (category: string, score: number) => {
    const cur = prefs.get(category);
    if (cur) cur.score = Math.max(cur.score, score);
    else prefs.set(category, { category, score, attributes: {} });
    return prefs.get(category)!;
  };

  for (const [category, n] of direct)
    ensure(category, Math.min(1, 0.55 + 0.15 * n));

  const childCount = new Map<string, number>();
  for (const category of direct.keys()) {
    const parent = index.get(category)?.parent_id;
    if (parent && index.has(parent))
      childCount.set(parent, (childCount.get(parent) || 0) + 1);
  }
  for (const [parent, n] of childCount) {
    if (!direct.has(parent)) ensure(parent, Math.min(0.8, 0.35 + 0.1 * n));
  }

  const setAttr = (
    category: string,
    attribute: string,
    value: string,
    weight: number,
  ) => {
    if (!allowsValue(index, category, attribute, value)) return false;
    const pref = prefs.get(category);
    if (!pref) return false;
    const attrs = (pref.attributes ||= {}) as Record<
      string,
      Record<string, number>
    >;
    const bucket = (attrs[attribute] ||= {});
    bucket[value] = Math.min(
      1,
      Math.max(bucket[value] || 0, weight) + (bucket[value] ? 0.1 : 0),
    );
    return true;
  };

  for (const p of picks) {
    for (const [attribute, value] of Object.entries(p.attributes)) {
      setAttr(p.category, attribute, value, 0.8);
    }
  }

  for (const q of QUIZ_QUESTIONS) {
    const values = answers[q.id] || [];
    if (values.length === 0) continue;
    if (q.target.category === "*") {
      // Land on the nearest category in each picked lineage that lists the value.
      for (const v of values) {
        const targets = new Set<string>();
        for (const category of prefs.keys()) {
          const target = lineage(category, index).find(
            (c) => prefs.has(c) && allowsValue(index, c, q.target.attribute, v),
          );
          if (target) targets.add(target);
        }
        for (const target of targets)
          setAttr(target, q.target.attribute, v, 0.9);
      }
      continue;
    }
    if (!prefs.has(q.target.category)) {
      // Answered a question about a subcategory they didn't pick directly,
      // e.g. home style when they only picked a coffee machine. Add it gently.
      ensure(q.target.category, 0.5);
    }
    for (const v of values)
      setAttr(q.target.category, q.target.attribute, v, 0.9);
  }

  return [...prefs.values()]
    .map((p) => ({
      ...p,
      score: round(p.score),
      attributes:
        p.attributes && Object.keys(p.attributes).length > 0
          ? p.attributes
          : undefined,
    }))
    .sort((a, b) => b.score - a.score);
}
