export interface ScoreTone {
  label: string;
  text: string;
  bar: string;
  ring: string;
  soft: string;
}

export function scoreTone(score: number): ScoreTone {
  if (score >= 80) {
    return {
      label: "Strong match",
      text: "text-emerald-700",
      bar: "bg-emerald-500",
      ring: "ring-emerald-500",
      soft: "bg-emerald-50",
    };
  }
  if (score >= 50) {
    return {
      label: "Fair match",
      text: "text-amber-700",
      bar: "bg-amber-500",
      ring: "ring-amber-500",
      soft: "bg-amber-50",
    };
  }
  return {
    label: "Weak match",
    text: "text-rose-700",
    bar: "bg-rose-500",
    ring: "ring-rose-500",
    soft: "bg-rose-50",
  };
}

export function formatPkr(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK")}`;
}
