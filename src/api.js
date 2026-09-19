const API_URL = "https://ecommerce-backend-ecmj.onrender.com/api";

export async function getProducts() {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/products`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}
export async function searchProducts(name) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/products/search?name=${encodeURIComponent(name)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Failed to search products");
  }

  return response.json();
}
export async function filterProducts(minPrice, maxPrice) {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/products/filter?minPrice=${minPrice}&maxPrice=${maxPrice}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("Failed to filter products");
  }

  return response.json();
}