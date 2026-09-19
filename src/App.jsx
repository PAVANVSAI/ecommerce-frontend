import { useEffect, useMemo, useState } from "react";
import Login from "./Login";
import ProductCard from "./ProductCard";
import { filterProducts, getProducts, searchProducts } from "./api";

function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadProducts() {
    setLoading(true);
    setMessage("");
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      console.error(error);
      setMessage("Could not load products. Please log in again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (loggedIn) loadProducts();
  }, [loggedIn]);

  function addToCart(product) {
    setCart((currentCart) => [...currentCart, product]);
  }

  function removeFromCart(productId) {
    setCart((currentCart) => {
      const index = currentCart.findIndex((product) => product.productId === productId);
      if (index === -1) return currentCart;
      return currentCart.filter((_, itemIndex) => itemIndex !== index);
    });
  }

  async function handleSearch() {
    if (!search.trim()) {
      loadProducts();
      return;
    }
    setLoading(true);
    try {
      setProducts(await searchProducts(search.trim()));
    } catch (error) {
      console.error(error);
      setMessage("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFilter() {
    if (minPrice === "" || maxPrice === "") {
      setMessage("Enter both minimum and maximum price.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      setProducts(await filterProducts(minPrice, maxPrice));
    } catch (error) {
      console.error(error);
      setMessage("Filter failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function clearFilters() {
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    loadProducts();
  }

  function handleLoginSuccess() {
    setLoggedIn(true);
  }

  function logout() {
    localStorage.removeItem("token");
    setLoggedIn(false);
    setProducts([]);
    setCart([]);
  }

  const cartTotal = useMemo(
    () => cart.reduce((total, product) => total + Number(product.price), 0),
    [cart]
  );

  if (!loggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container nav-inner">
          <div className="brand">
            <span className="brand-mark">M</span>
            <div>
              <strong>Marketly</strong>
              <span>everyday essentials</span>
            </div>
          </div>

          <div className="nav-actions">
            <button className="cart-pill" onClick={() => document.getElementById("cart")?.scrollIntoView({ behavior: "smooth" })}>
              Cart <span>{cart.length}</span>
            </button>
            <button className="logout-button" onClick={logout}>Logout</button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-content">
            <div>
              <p className="eyebrow">WELCOME BACK</p>
              <h1>Good products.<br />No unnecessary noise.</h1>
              <p className="hero-copy">Browse your essentials, find what you need, and add it to your cart in a few clicks.</p>
            </div>
            <div className="hero-card">
              <span>YOUR CART</span>
              <strong>{cart.length} {cart.length === 1 ? "item" : "items"}</strong>
              <small>₹{cartTotal.toFixed(2)}</small>
            </div>
          </div>
        </section>

        <section className="container shop-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SHOP</p>
              <h2>Find your next favorite</h2>
            </div>
            <button className="clear-button" onClick={clearFilters}>Reset</button>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && handleSearch()}
              />
              <button onClick={handleSearch}>Search</button>
            </div>

            <div className="price-box">
              <input type="number" min="0" placeholder="Min ₹" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
              <span>—</span>
              <input type="number" min="0" placeholder="Max ₹" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
              <button onClick={handleFilter}>Filter</button>
            </div>
          </div>

          {message && <div className="notice">{message}</div>}

          {loading ? (
            <div className="empty-state"><strong>Loading products...</strong><span>Talking to your Spring Boot backend.</span></div>
          ) : products.length === 0 ? (
            <div className="empty-state"><strong>No products found</strong><span>Try another search or reset your filters.</span></div>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product.productId} product={product} addToCart={addToCart} />
              ))}
            </div>
          )}
        </section>

        <section className="container cart-section" id="cart">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR BAG</p>
              <h2>Cart</h2>
            </div>
            <span className="cart-count">{cart.length} items</span>
          </div>

          {cart.length === 0 ? (
            <div className="cart-empty">Your cart is waiting. Add something you like.</div>
          ) : (
            <div className="cart-panel">
              <div className="cart-list">
                {cart.map((product, index) => (
                  <div className="cart-item" key={`${product.productId}-${index}`}>
                    <div>
                      <strong>{product.name}</strong>
                      <span>{product.description}</span>
                    </div>
                    <div className="cart-item-right">
                      <strong>₹{Number(product.price).toFixed(2)}</strong>
                      <button onClick={() => removeFromCart(product.productId)}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="cart-summary">
                <span>Total</span>
                <strong>₹{cartTotal.toFixed(2)}</strong>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer>Marketly · React frontend · Spring Boot API</footer>
    </div>
  );
}

export default App;
