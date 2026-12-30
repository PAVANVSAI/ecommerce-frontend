
import API_URL from "./config/api";

async function apiRequest(endpoint) {
  const token = localStorage.getItem("token");

  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, { headers });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json();
}

export function getProducts() {
  return apiRequest("/api/products");
}

export function searchProducts(name) {
  return apiRequest(
    `/api/products/search?name=${encodeURIComponent(name)}`
  );
}

export function filterProducts(minPrice, maxPrice) {
  return apiRequest(
    `/api/products/filter?minPrice=${minPrice}&maxPrice=${maxPrice}`
  );
}
