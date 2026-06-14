"use client";

import { useEffect, useState } from "react";
import { getAlternatives, getProduct, getSuitability } from "@/lib/api";
import type { AlternativeResult, Product, SuitabilityResult } from "@/lib/types";
import { formatPkr } from "@/lib/score";
import { SizeSelector } from "@/components/SizeSelector";
import { SuitabilityPanel } from "@/components/SuitabilityPanel";
import { AlternativeCard } from "@/components/AlternativeCard";

const START_PRODUCT_ID = "1";

export default function Home() {
  const [productId, setProductId] = useState(START_PRODUCT_ID);
  const [product, setProduct] = useState<Product | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [suitability, setSuitability] = useState<SuitabilityResult | null>(null);
  const [alternatives, setAlternatives] = useState<AlternativeResult[]>([]);
  const [scoring, setScoring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);
    getProduct(productId)
      .then((fetched) => {
        if (!active) return;
        setProduct(fetched);
        setSize((current) => {
          if (current && fetched.variants.some((v) => v.size === current)) {
            return current;
          }
          const firstInStock = fetched.variants.find((v) => v.stock > 0);
          return firstInStock?.size ?? fetched.variants[0]?.size ?? null;
        });
      })
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!size) return;
    let active = true;
    setScoring(true);
    Promise.all([
      getSuitability(productId, size),
      getAlternatives(productId, size),
    ])
      .then(([nextSuitability, nextAlternatives]) => {
        if (!active) return;
        setSuitability(nextSuitability);
        setAlternatives(nextAlternatives);
      })
      .catch((e: Error) => active && setError(e.message))
      .finally(() => {
        if (active) setScoring(false);
      });
    return () => {
      active = false;
    };
  }, [productId, size]);

  function selectAlternative(id: string) {
    setSuitability(null);
    setProductId(id);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <span className="text-xl font-black tracking-tight">LAAM</span>
          <span className="text-sm text-neutral-500">Buy with confidence</span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8">
        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}. Is the backend running on{" "}
            <code className="font-mono">http://localhost:3001</code>?
          </div>
        )}

        {!product ? (
          <div className="h-96 animate-pulse rounded-2xl bg-neutral-100" />
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="aspect-[3/4] bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <p className="text-sm uppercase tracking-wide text-neutral-500">
                  {product.brand}
                </p>
                <h1 className="mt-1 text-2xl font-semibold">{product.name}</h1>
                <p className="mt-2 text-xl font-bold">
                  {formatPkr(product.basePrice)}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  {product.description}
                </p>
                <p className="mt-3 text-xs text-neutral-500">
                  Delivery: express in {product.delivery.express.days} day(s) ·
                  standard in {product.delivery.standard.days} days
                </p>
              </div>

              <SizeSelector
                variants={product.variants}
                selected={size}
                onSelect={setSize}
              />

              <SuitabilityPanel result={suitability} loading={scoring} />
            </div>
          </div>
        )}

        <section className="mt-12">
          <h2 className="text-lg font-semibold">
            Better matches in size {size ?? ""}
          </h2>
          <p className="mb-4 text-sm text-neutral-500">
            Ranked by suitability for the size you picked. Tap one to compare.
          </p>

          {scoring ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-2xl bg-neutral-100"
                />
              ))}
            </div>
          ) : alternatives.length === 0 ? (
            <p className="rounded-xl border border-neutral-200 bg-white p-4 text-sm text-neutral-500">
              No in-stock alternatives in this size — this product is your best
              available option right now.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {alternatives.map((alternative) => (
                <AlternativeCard
                  key={alternative.productId}
                  alternative={alternative}
                  onSelect={selectAlternative}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
