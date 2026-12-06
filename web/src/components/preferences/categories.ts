import type { TaxonomyCategory } from "../../api/types/data-contracts";

export interface CategoryLookup {
  name: (id: string) => string;
  topLevel: (id: string) => string;
}

/* Name and top-level parent for taxonomy ids, so no screen shows "105". */
export function categoryLookup(
  categories: TaxonomyCategory[] = [],
): CategoryLookup {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const topLevel = (id: string) => {
    let cur = id;
    for (let i = 0; i < 10; i++) {
      const parent = byId.get(cur)?.parent_id;
      if (!parent || !byId.has(parent)) break;
      cur = parent;
    }
    return cur;
  };
  return {
    name: (id) => byId.get(id)?.name || `Category ${id}`,
    topLevel,
  };
}

/* Colour-blind friendly series colours that hold up on white and gray-800. */
export const SERIES_COLORS = [
  "#3046f2",
  "#14a07d",
  "#e8691b",
  "#9b5de5",
  "#d6336c",
  "#b8860b",
  "#0ea5e9",
  "#64748b",
];
