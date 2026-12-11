import type {
  PreferenceItem,
  TaxonomyCategory,
} from "../../api/types/data-contracts";

/*
 * The interest quiz. It starts with the person's life (who they shop for,
 * what's going on right now), uses that to suggest interests, lets them
 * pick from a plain list, then asks a few follow-up questions that only
 * show up when they're relevant. The answers become the same
 * PreferenceItem list the API already accepts.
 */

export interface LifeOption {
  id: string;
  label: string;
}

export const SHOP_FOR: LifeOption[] = [
  { id: "me", label: "Just me" },
  { id: "partner", label: "A partner" },
  { id: "kids", label: "Kids" },
  { id: "baby", label: "A baby" },
  { id: "home", label: "The home" },
  { id: "work", label: "Work" },
  { id: "gifts", label: "Gifts for others" },
];

export const LIFE_NOW: LifeOption[] = [
  { id: "moving", label: "Moving house" },
  { id: "new_job", label: "Starting a new job" },
  { id: "fitness", label: "Getting fitter" },
  { id: "baby_coming", label: "Expecting a baby" },
  { id: "trip", label: "Planning a trip" },
  { id: "studying", label: "Studying" },
  { id: "hosting", label: "Hosting friends and family" },
];

export interface Interest {
  id: string;
  label: string;
  group: string;
  category: string;
  attributes?: Record<string, string>;
}

export const INTEREST_GROUPS = [
  "Tech",
  "Clothes and style",
  "Home",
  "Health and self-care",
  "Books, films and games",
  "Family and everyday",
] as const;

export const INTERESTS: Interest[] = [
  { id: "phones", label: "Phones", group: "Tech", category: "101" },
  { id: "laptops", label: "Laptops", group: "Tech", category: "102" },
  { id: "tablets", label: "Tablets", group: "Tech", category: "103" },
  {
    id: "watches_smart",
    label: "Smartwatches and trackers",
    group: "Tech",
    category: "104",
  },
  {
    id: "audio",
    label: "Headphones and speakers",
    group: "Tech",
    category: "105",
  },
  {
    id: "software",
    label: "Apps and software",
    group: "Tech",
    category: "1400",
  },

  {
    id: "everyday_clothes",
    label: "Everyday clothes",
    group: "Clothes and style",
    category: "201",
    attributes: { occasion: "casual" },
  },
  {
    id: "activewear",
    label: "Gym and running gear",
    group: "Clothes and style",
    category: "201",
    attributes: { type: "activewear", occasion: "sports" },
  },
  {
    id: "workwear",
    label: "Workwear",
    group: "Clothes and style",
    category: "802",
  },
  {
    id: "sneakers",
    label: "Trainers",
    group: "Clothes and style",
    category: "202",
    attributes: { type: "sneakers" },
  },
  {
    id: "smart_shoes",
    label: "Boots and smart shoes",
    group: "Clothes and style",
    category: "202",
    attributes: { type: "boots" },
  },
  {
    id: "jewellery",
    label: "Jewellery and watches",
    group: "Clothes and style",
    category: "1200",
  },

  { id: "furniture", label: "Furniture", group: "Home", category: "301" },
  {
    id: "kitchen",
    label: "Cooking and kitchen",
    group: "Home",
    category: "302",
  },
  {
    id: "coffee",
    label: "Coffee and small appliances",
    group: "Home",
    category: "302",
    attributes: { type: "small_appliance" },
  },
  {
    id: "garden",
    label: "Garden and plants",
    group: "Home",
    category: "303",
  },
  { id: "diy", label: "DIY and tools", group: "Home", category: "304" },

  {
    id: "skincare",
    label: "Skincare",
    group: "Health and self-care",
    category: "401",
  },
  {
    id: "makeup",
    label: "Makeup",
    group: "Health and self-care",
    category: "402",
  },
  {
    id: "supplements",
    label: "Vitamins and protein",
    group: "Health and self-care",
    category: "601",
  },
  {
    id: "personal_care",
    label: "Personal care",
    group: "Health and self-care",
    category: "602",
  },

  {
    id: "books",
    label: "Books",
    group: "Books, films and games",
    category: "501",
  },
  {
    id: "films",
    label: "Films",
    group: "Books, films and games",
    category: "502",
  },
  {
    id: "streaming",
    label: "Streaming and music",
    group: "Books, films and games",
    category: "503",
  },
  {
    id: "gaming",
    label: "Video games",
    group: "Books, films and games",
    category: "900",
  },

  {
    id: "baby_gear",
    label: "Baby gear",
    group: "Family and everyday",
    category: "701",
  },
  {
    id: "kids_clothes",
    label: "Kids' clothes",
    group: "Family and everyday",
    category: "702",
  },
  {
    id: "toys",
    label: "Toys and board games",
    group: "Family and everyday",
    category: "700",
  },
  {
    id: "groceries",
    label: "Food and groceries",
    group: "Family and everyday",
    category: "1100",
  },
  {
    id: "travel",
    label: "Travel and luggage",
    group: "Family and everyday",
    category: "1000",
  },
  {
    id: "stationery",
    label: "Stationery",
    group: "Family and everyday",
    category: "801",
  },
  {
    id: "gifts",
    label: "Gifts",
    group: "Family and everyday",
    category: "1300",
  },
];

/* Which interests each life answer makes likely. These start ticked. */
export const SUGGESTS: Record<string, string[]> = {
  partner: ["gifts"],
  kids: ["toys", "kids_clothes"],
  baby: ["baby_gear", "kids_clothes"],
  home: ["furniture", "kitchen"],
  work: ["workwear", "laptops", "stationery"],
  gifts: ["gifts"],
  moving: ["furniture", "kitchen", "diy"],
  new_job: ["workwear", "smart_shoes", "laptops"],
  fitness: ["activewear", "sneakers", "watches_smart", "supplements"],
  baby_coming: ["baby_gear", "kids_clothes"],
  trip: ["travel", "audio"],
  studying: ["laptops", "tablets", "stationery", "books"],
  hosting: ["kitchen", "coffee", "groceries"],
};

export function suggestedInterests(life: string[]): string[] {
  const out = new Set<string>();
  for (const id of life) for (const i of SUGGESTS[id] || []) out.add(i);
  return INTERESTS.filter((i) => out.has(i.id)).map((i) => i.id);
}

export const MAX_QUESTIONS = 5;

export interface QuizOption {
  value: string;
  label: string;
  hint?: string;
}

export interface QuizQuestion {
  id: string;
  title: string;
  multi: boolean;
  /* Show the question only if one of these categories (or a child) was picked.
     Order matters: only the first MAX_QUESTIONS that apply are asked. */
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
    when: ["101", "103", "104"],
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
    when: ["201", "802"],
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
    when: ["301"],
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
    id: "diet",
    title: "Do you eat a certain way?",
    multi: true,
    when: ["1100"],
    target: { category: "1100", attribute: "dietary_preference" },
    options: [
      { value: "vegetarian", label: "Vegetarian" },
      { value: "vegan", label: "Vegan" },
      { value: "gluten_free", label: "Gluten-free" },
      { value: "keto", label: "Low carb" },
      { value: "organic", label: "Organic when I can" },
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
  interestIds: string[],
  index: CategoryIndex,
): QuizQuestion[] {
  const picked = INTERESTS.filter((i) => interestIds.includes(i.id));
  const touched = new Set(picked.flatMap((i) => lineage(i.category, index)));
  return QUIZ_QUESTIONS.filter((q) => {
    if (q.target.category !== "*" && !index.has(q.target.category))
      return false;
    if (!q.when) return picked.length > 0;
    return q.when.some((c) => touched.has(c));
  }).slice(0, MAX_QUESTIONS);
}

const round = (n: number) => Math.round(n * 100) / 100;

/*
 * Turn life answers, interests and follow-up answers into preference items.
 * - A picked interest's category scores 0.7, plus 0.1 for each extra
 *   interest in the same category, plus 0.1 if a life answer suggested it
 *   (they told us twice). Max 1.
 * - Its parent gets a weaker 0.35 + 0.1 per picked child, so a store asking
 *   about "Fashion" still hears about someone who only picked "Trainers".
 * - Attributes that come with an interest count 0.8; follow-up answers
 *   count 0.9, since people said them outright.
 */
export function buildPreferences(
  interestIds: string[],
  answers: QuizAnswers,
  categories: TaxonomyCategory[],
  life: string[] = [],
): PreferenceItem[] {
  const index = indexCategories(categories);
  const picked = INTERESTS.filter(
    (i) => interestIds.includes(i.id) && index.has(i.category),
  );
  const suggested = new Set(suggestedInterests(life));

  const direct = new Map<string, { n: number; boosted: boolean }>();
  for (const i of picked) {
    const cur = direct.get(i.category) || { n: 0, boosted: false };
    direct.set(i.category, {
      n: cur.n + 1,
      boosted: cur.boosted || suggested.has(i.id),
    });
  }

  const prefs = new Map<string, PreferenceItem>();
  const ensure = (category: string, score: number) => {
    const cur = prefs.get(category);
    if (cur) cur.score = Math.max(cur.score, score);
    else prefs.set(category, { category, score, attributes: {} });
    return prefs.get(category)!;
  };

  for (const [category, { n, boosted }] of direct)
    ensure(category, Math.min(1, 0.6 + 0.1 * n + (boosted ? 0.1 : 0)));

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

  for (const i of picked) {
    for (const [attribute, value] of Object.entries(i.attributes || {})) {
      setAttr(i.category, attribute, value, 0.8);
    }
  }

  // Who they buy gifts for follows from who they said they shop for.
  if (prefs.has("1300")) {
    if (life.includes("kids")) setAttr("1300", "recipient", "for_kids", 0.8);
    if (life.includes("partner"))
      setAttr("1300", "recipient", "for_couple", 0.8);
  }

  const shown = new Set(
    questionsFor(
      picked.map((i) => i.id),
      index,
    ).map((q) => q.id),
  );
  for (const q of QUIZ_QUESTIONS) {
    const values = shown.has(q.id) ? answers[q.id] || [] : [];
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
      // Answered a question about a category they only touched through a
      // sibling, e.g. home style when they only picked the kitchen.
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
