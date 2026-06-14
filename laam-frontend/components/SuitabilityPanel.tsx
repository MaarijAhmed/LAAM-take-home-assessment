import type { SuitabilityResult } from "@/lib/types";
import { scoreTone } from "@/lib/score";

interface Props {
  result: SuitabilityResult | null;
  loading: boolean;
}

const SIGNAL_LABELS: Record<string, string> = {
  stock: "Stock",
  delivery: "Delivery",
  availability: "Availability",
};

export function SuitabilityPanel({ result, loading }: Props) {
  if (loading || !result) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="h-24 animate-pulse rounded-xl bg-neutral-100" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-neutral-100" />
          ))}
        </div>
      </div>
    );
  }

  if (!result.available) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <p className="text-lg font-semibold text-rose-700">
          Out of stock in size {result.size}
        </p>
        <p className="mt-1 text-sm text-rose-600">
          We&apos;re not scoring this one — it isn&apos;t available in your size.
          Check the better matches below instead.
        </p>
      </div>
    );
  }

  const tone = scoreTone(result.score);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6">
      <div className={`flex items-center gap-4 rounded-xl p-4 ${tone.soft}`}>
        <div
          className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white ring-4 ${tone.ring}`}
        >
          <span className={`text-2xl font-bold ${tone.text}`}>
            {result.score}
          </span>
        </div>
        <div>
          <p className={`text-lg font-semibold ${tone.text}`}>{tone.label}</p>
          <p className="text-sm text-neutral-600">
            Suitability score {result.score}/{result.maxScore} for size{" "}
            <span className="font-medium">{result.size}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {result.breakdown.signals.map((signal) => {
          const pct = Math.round((signal.points / signal.maxPoints) * 100);
          return (
            <div key={signal.name}>
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-sm font-medium text-neutral-800">
                  {SIGNAL_LABELS[signal.name] ?? signal.name}
                </span>
                <span className="text-xs tabular-nums text-neutral-500">
                  {signal.points}/{signal.maxPoints}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  className={`h-full rounded-full ${scoreTone(pct).bar}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-neutral-500">{signal.reason}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
