import type { AlternativeResult } from "@/lib/types";
import { formatPkr, scoreTone } from "@/lib/score";

interface Props {
  alternative: AlternativeResult;
  onSelect: (id: string) => void;
}

export function AlternativeCard({ alternative, onSelect }: Props) {
  const tone = scoreTone(alternative.score);

  return (
    <button
      onClick={() => onSelect(alternative.productId)}
      className="group flex w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-left transition hover:border-neutral-900 hover:shadow-md"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={alternative.image}
          alt={alternative.name}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        <span
          className={`absolute left-2 top-2 rounded-full bg-white px-2 py-1 text-xs font-bold ${tone.text}`}
        >
          {alternative.score}/100
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="text-xs uppercase tracking-wide text-neutral-500">
          {alternative.brand}
        </p>
        <p className="line-clamp-2 text-sm font-medium text-neutral-900">
          {alternative.name}
        </p>
        <p className="mt-auto pt-2 text-sm font-semibold text-neutral-800">
          {formatPkr(alternative.basePrice)}
        </p>
      </div>
    </button>
  );
}
