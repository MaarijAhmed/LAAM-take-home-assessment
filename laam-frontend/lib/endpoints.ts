export const endpoints = {
  product: (id: string) => `/products/${id}`,
  suitability: (id: string, size: string) =>
    `/products/${id}/suitability?size=${encodeURIComponent(size)}`,
  alternatives: (id: string, size: string) =>
    `/products/${id}/alternatives?size=${encodeURIComponent(size)}`,
} as const;
