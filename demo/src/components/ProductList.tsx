import { LayoutGroup } from "motion/react";
import { Product } from "../data/products";
import { ProductCard } from "./ProductCard";

interface ProductListProps {
  products: Product[];
  onProductClick?: (product: Product) => void;
  onPurchaseClick?: (product: Product) => void;
  recommendationLevels?: Map<string, "high" | "medium">;
  categoryNameMap: Record<string, string>;
}

export function ProductList({
  products,
  onProductClick,
  onPurchaseClick,
  recommendationLevels = new Map(),
  categoryNameMap,
}: ProductListProps) {
  if (!products || products.length === 0) {
    return (
      <p className="py-20 text-center text-stone-500">
        Nothing matches that search. Try a category like “laptop” or “shoes”.
      </p>
    );
  }

  // Cards animate to their new spot when Tapiro's scores re-sort the list
  return (
    <LayoutGroup>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onProductClick={onProductClick}
            onPurchaseClick={onPurchaseClick}
            recommendationLevel={recommendationLevels.get(product.id) || null}
            categoryNameMap={categoryNameMap}
          />
        ))}
      </ul>
    </LayoutGroup>
  );
}
