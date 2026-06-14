import type { Variant } from "@/lib/types";

interface Props {
  variants: Variant[];
  selected: string | null;
  onSelect: (size: string) => void;
}

export function SizeSelector({ variants, selected, onSelect }: Props) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-neutral-700">Select size</p>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => {
          const soldOut = variant.stock === 0;
          const active = variant.size === selected;
          return (
            <button
              key={variant.size}
              onClick={() => onSelect(variant.size)}
              className={[
                "relative min-w-14 rounded-xl border px-4 py-2 text-sm font-medium transition",
                active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900",
                soldOut ? "text-neutral-400 line-through" : "",
              ].join(" ")}
            >
              {variant.size}
            </button>
          );
        })}
      </div>
      {selected && (
        <p className="mt-2 text-xs text-neutral-500">
          {variants.find((v) => v.size === selected)?.stock === 0
            ? "This size is out of stock — see the score and alternatives below."
            : `${variants.find((v) => v.size === selected)?.stock} left in size ${selected}`}
        </p>
      )}
    </div>
  );
}
