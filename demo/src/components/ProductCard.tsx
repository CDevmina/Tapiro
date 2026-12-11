import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Product } from "../data/products";

interface ProductCardProps {
  product: Product;
  onProductClick?: (product: Product) => void;
  onPurchaseClick?: (product: Product) => void;
  recommendationLevel?: "high" | "medium" | null;
  categoryNameMap: Record<string, string>;
}

export function ProductCard({
  product,
  onProductClick,
  onPurchaseClick,
  recommendationLevel,
  categoryNameMap,
}: ProductCardProps) {
  const [bought, setBought] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handlePurchase = () => {
    onPurchaseClick?.(product);
    setBought(true);
    setTimeout(() => setBought(false), 1600);
  };

  return (
    <motion.li
      layout
      transition={{ type: "spring", stiffness: 220, damping: 30 }}
      className="group flex flex-col"
    >
      <button
        type="button"
        onClick={() => onProductClick?.(product)}
        className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-stone-100 text-left"
        title="Opening a product counts as a view and is sent to Tapiro"
      >
        {imgFailed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-6 text-center">
            <span className="text-sm font-semibold tracking-wide text-stone-500 uppercase">
              {product.brand}
            </span>
            <span className="text-xs text-stone-400">Photo coming soon</span>
          </div>
        ) : (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain p-6 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {recommendationLevel && (
          <span
            className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
              recommendationLevel === "high"
                ? "bg-tapiro text-white"
                : "bg-white text-tapiro"
            }`}
          >
            {recommendationLevel === "high" ? "Top pick for you" : "For you"}
          </span>
        )}
      </button>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-[15px] font-medium">
            {product.name}
          </h3>
          <p className="text-sm text-stone-500">
            {categoryNameMap[product.categoryId] || product.categoryId}
          </p>
        </div>
        <p className="shrink-0 text-[15px] font-semibold tabular-nums">
          ${product.price.toFixed(0)}
        </p>
      </div>
      {onPurchaseClick && (
        <button
          onClick={handlePurchase}
          className="relative mt-3 h-10 overflow-hidden rounded-full border border-stone-900 text-sm font-semibold transition hover:bg-stone-900 hover:text-white"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={bought ? "done" : "buy"}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="block"
            >
              {bought ? "Sent to Tapiro" : "Buy"}
            </motion.span>
          </AnimatePresence>
        </button>
      )}
    </motion.li>
  );
}
