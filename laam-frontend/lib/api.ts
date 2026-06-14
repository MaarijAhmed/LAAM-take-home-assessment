import type {
  ApiEnvelope,
  AlternativeResult,
  Product,
  SuitabilityResult,
} from "./types";
import { endpoints } from "./endpoints";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api";

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, { cache: "no-store" });
  const body = (await response.json()) as ApiEnvelope<T>;

  if (!body.success || body.data === undefined) {
    throw new Error(body.error?.message ?? "Something went wrong");
  }
  return body.data;
}

export function getProduct(id: string): Promise<Product> {
  return getJson<Product>(endpoints.product(id));
}

export function getSuitability(
  id: string,
  size: string,
): Promise<SuitabilityResult> {
  return getJson<SuitabilityResult>(endpoints.suitability(id, size));
}

export function getAlternatives(
  id: string,
  size: string,
): Promise<AlternativeResult[]> {
  return getJson<AlternativeResult[]>(endpoints.alternatives(id, size));
}
