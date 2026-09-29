import type { DummyProduct, DummyProductsResponse } from "@/types/product";

const BASE_URL = "https://dummyjson.com";

async function request<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) {
    throw new Error(`DummyJSON ${path} failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function getProducts(limit = 20, skip = 0) {
  return request<DummyProductsResponse>(`/products?limit=${limit}&skip=${skip}`);
}

export function getProductById(id: number) {
  return request<DummyProduct>(`/products/${id}`);
}

export function searchProducts(query: string) {
  return request<DummyProductsResponse>(`/products/search?q=${encodeURIComponent(query)}`);
}

export function getCategories() {
  return request<string[]>("/products/category-list");
}

export function getProductsByCategory(category: string) {
  return request<DummyProductsResponse>(`/products/category/${encodeURIComponent(category)}`);
}
