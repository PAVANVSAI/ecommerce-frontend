
import { useEffect, useMemo, useState } from "react";
import Login from "./Login";
import ProductCard from "./ProductCard";
import { getProducts } from "./api";
import ProductDetails from "./ProductDetails";
import Checkout from "./Checkout";

function App() {
  const [loggedIn, setLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
  );

  const [accountEmail, setAccountEmail] = useState(
    localStorage.getItem("accountEmail") || ""
  );

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [currentView, setCurrentView] = useState("shop");

  const [products, setProducts] = useState([]);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("guestCart")) || [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  async function loadProducts() {
    setLoading(true);
    setMessage("");

    try {
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      showNotice("Could not load products. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem("guestCart", JSON.stringify(cart));
  }, [cart]);

  function showNotice(text, type = "success") {
    setMessage(text);
    setMessageType(type);
  }

  const categories = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => product.category?.name)
          .filter(Boolean)
      )
    ];
  }, [products]);

  const visibleProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "All") {
      result = result.filter(
        (product) => product.category?.name === selectedCategory
      );
    }

    const term = search.trim().toLowerCase();

    if (term) {
      result = result.filter((product) =>
        [
          product.name,
          product.description,
          product.category?.name
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term))
      );
    }

    if (minPrice !== "") {
      result = result.filter(
        (product) => Number(product.price) >= Number(minPrice)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (product) => Number(product.price) <= Number(maxPrice)
      );
    }

    if (sortBy === "price-low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [
    products,
    selectedCategory,
    search,
    minPrice,
    maxPrice,
    sortBy
  ]);

  function addToCart(product, requestedQuantity = 1) {
    const stock = Number(product.stockQuantity);

    if (Number.isFinite(stock) && stock <= 0) {
      showNotice(`${product.name} is out of stock.`, "error");
      return;
    }

    setCart((currentCart) => {
      const existing = currentCart.find(
        (item) => item.productId === product.productId
      );

      const currentQuantity = existing?.quantity || 0;
      const nextQuantity = currentQuantity + requestedQuantity;
      const safeQuantity = Number.isFinite(stock)
        ? Math.min(nextQuantity, stock)
        : nextQuantity;

      if (safeQuantity <= currentQuantity) {
        showNotice(`Only ${stock} units are available.`, "error");
        return currentCart;
      }

      if (existing) {
        return currentCart.map((item) =>
          item.productId === product.productId
            ? { ...item, ...product, quantity: safeQuantity }
            : item
        );
      }

      return [
        ...currentCart,
        { ...product, quantity: safeQuantity }
      ];
    });

    showNotice(`${product.name} added to your cart.`);
  }

  function updateQuantity(productId, change) {
    setCart((currentCart) =>
      currentCart
        .map((item) => {
          if (item.productId !== productId) return item;

          const stock = Number(item.stockQuantity);
          const nextQuantity = item.quantity + change;

          if (Number.isFinite(stock) && nextQuantity > stock) {
            showNotice(`Only ${stock} units are available.`, "error");
            return item;
          }

          return { ...item, quantity: nextQuantity };
        })
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(productId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.productId !== productId)
    );

    showNotice("Item removed from your cart.");
  }

  function clearFilters() {
    setSearch("");
    setSelectedCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("featured");
    setMessage("");
  }

  function handleLoginSuccess() {
    const savedEmail = localStorage.getItem("accountEmail") || "";

    setAccountEmail(savedEmail);
    setLoggedIn(true);
    setShowLogin(false);
    setCurrentView("shop");
    showNotice("Welcome! You are now signed in.");
  }

  function confirmLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("accountEmail");

    setLoggedIn(false);
    setAccountEmail("");
    setShowLogoutConfirm(false);
    setShowAccountMenu(false);
    setCurrentView("shop");
    setShowLogin(false);

    showNotice("You have been logged out. Your cart is saved.");
  }

  function handleCheckout() {
    if (cart.length === 0) {
      showNotice("Your cart is empty.", "error");
      return;
    }

    if (!loggedIn) {
      setShowLogin(true);
      showNotice("Please sign in to continue to checkout.", "error");
      return;
    }

    setCurrentView("checkout");
    setMessage("");
  }

  function openAccountView(view) {
    setCurrentView(view);
    setShowAccountMenu(false);
    setSelectedProduct(null);
    setMessage("");
  }

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + Number(item.price) * item.quantity,
        0
      ),
    [cart]
  );

  if (selectedProduct) {
    return (
      <ProductDetails
        product={selectedProduct}
        onBack={() => setSelectedProduct(null)}
        addToCart={addToCart}
      />
    );
  }

  if (showLogin) {
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onBack={() => setShowLogin(false)}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container nav-inner">
          <button
            className="brand brand-home-button"
            onClick={() => openAccountView("shop")}
          >
            <span className="brand-mark">M</span>
            <span className="brand-text">
              <strong>Marketly</strong>
              <span>everyday essentials</span>
            </span>
          </button>

          <div className="nav-actions">
            <button
              className="cart-pill"
              onClick={() => {
                setCurrentView("shop");
                setTimeout(() => {
                  document.getElementById("cart")?.scrollIntoView({
                    behavior: "smooth"
                  });
                }, 0);
              }}
            >
              Cart <span>{cartCount}</span>
            </button>

            {loggedIn ? (
              <div className="account-menu-wrapper">
                <button
                  className="account-menu-trigger"
                  onClick={() =>
                    setShowAccountMenu((current) => !current)
                  }
                  aria-expanded={showAccountMenu}
                  aria-label="Open account menu"
                >
                  <span className="account-avatar">
                    {accountEmail
                      ? accountEmail.charAt(0).toUpperCase()
                      : "U"}
                  </span>
                  <span>Account</span>
                  <span className="account-chevron">
                    {showAccountMenu ? "▲" : "▼"}
                  </span>
                </button>

                {showAccountMenu && (
                  <div className="account-dropdown">
                    <div className="account-dropdown-user">
                      <strong>Signed in</strong>
                      <span>{accountEmail || "Account email unavailable"}</span>
                    </div>

                    <button
                      onClick={() => openAccountView("account")}
                    >
                      My Account
                    </button>

                    <button
                      onClick={() => openAccountView("orders")}
                    >
                      My Orders
                    </button>

                    <button
                      className="dropdown-logout"
                      onClick={() => {
                        setShowAccountMenu(false);
                        setShowLogoutConfirm(true);
                      }}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                className="logout-button"
                onClick={() => setShowLogin(true)}
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {message && (
        <div className={`notice auth-notice ${messageType}`} role="status">
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {currentView === "checkout" && loggedIn ? (
        <Checkout
          cart={cart}
          onBack={() => setCurrentView("shop")}
        />
      ) : currentView === "account" && loggedIn ? (
        <main className="container account-page">
          <button
            className="back-to-shop"
            onClick={() => setCurrentView("shop")}
          >
            ← Back to shopping
          </button>

          <p className="eyebrow">YOUR PROFILE</p>
          <h1>My Account</h1>
          <p className="account-page-copy">
            Manage your Marketly account.
          </p>

          <section className="account-info-card">
            <div className="account-info-icon">👤</div>
            <div>
              <span className="account-info-label">Email address</span>
              <strong>{accountEmail || "Email not available"}</strong>
            </div>
          </section>

          <section className="account-info-card">
            <div className="account-info-icon">🔒</div>
            <div>
              <strong>Account security</strong>
              <span className="account-muted">
                You are currently signed in.
              </span>
            </div>
          </section>

          <button
            className="logout-button account-logout"
            onClick={() => setShowLogoutConfirm(true)}
          >
            Logout
          </button>
        </main>
      ) : currentView === "orders" && loggedIn ? (
        <main className="container account-page">
          <button
            className="back-to-shop"
            onClick={() => setCurrentView("shop")}
          >
            ← Back to shopping
          </button>

          <p className="eyebrow">PURCHASE HISTORY</p>
          <h1>My Orders</h1>
          <p className="account-page-copy">
            View and track your Marketly purchases.
          </p>

          <section className="orders-empty-card">
            <div className="orders-empty-icon">📦</div>
            <h2>Your orders will appear here</h2>
            <p>
              Order history is not connected yet. Once checkout and
              order storage are implemented, your purchases will appear here.
            </p>
            <button
              className="login-button"
              onClick={() => setCurrentView("shop")}
            >
              Start shopping
            </button>
          </section>
        </main>
      ) : (
        <main>
          <section className="hero">
            <div className="container hero-content">
              <div>
                <p className="eyebrow">
                  {loggedIn ? "WELCOME BACK" : "WELCOME TO MARKETLY"}
                </p>
                <h1>
                  Good products.
                  <br />
                  No unnecessary noise.
                </h1>
                <p className="hero-copy">
                  Browse your essentials, find what you need,
                  and add them to your cart in a few clicks.
                </p>
              </div>

              <div className="hero-card">
                <span>YOUR CART</span>
                <strong>
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </strong>
                <small>₹{cartSubtotal.toFixed(2)}</small>
              </div>
            </div>
          </section>

          <section className="category-section">
            <div className="container">
              <div className="category-heading">
                <span>EXPLORE</span>
                <h2>Shop by category</h2>
              </div>

              <div className="category-list">
                <button
                  className={`category-item ${
                    selectedCategory === "All" ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory("All")}
                >
                  <span>✦</span>
                  <strong>All Products</strong>
                </button>

                {categories.map((category) => (
                  <button
                    className={`category-item ${
                      selectedCategory === category ? "active" : ""
                    }`}
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                  >
                    <span>⌁</span>
                    <strong>{category}</strong>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="container shop-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">SHOP</p>
                <h2>Find your next favorite</h2>
                <p className="results-count">
                  Showing {visibleProducts.length} of {products.length} products
                </p>
              </div>

              <button className="clear-button" onClick={clearFilters}>
                Reset
              </button>
            </div>

            <div className="toolbar">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search products or categories..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="price-box">
                <input
                  type="number"
                  min="0"
                  placeholder="Min ₹"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                />

                <span>—</span>

                <input
                  type="number"
                  min="0"
                  placeholder="Max ₹"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                />
              </div>

              <select
                className="sort-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

            {loading ? (
              <div className="empty-state">
                <strong>Loading products...</strong>
                <span>Talking to your Spring Boot backend.</span>
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="empty-state">
                <strong>No products found</strong>
                <span>Try another search or reset your filters.</span>
              </div>
            ) : (
              <div className="product-grid">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.productId}
                    product={product}
                    addToCart={addToCart}
                    onViewDetails={setSelectedProduct}
                  />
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
              <span className="cart-count">{cartCount} items</span>
            </div>

            {cart.length === 0 ? (
              <div className="cart-empty">
                Your cart is waiting. Add something you like.
              </div>
            ) : (
              <div className="cart-panel">
                <div className="cart-list">
                  {cart.map((product) => (
                    <div className="cart-item" key={product.productId}>
                      <div className="cart-item-info">
                        <strong>{product.name}</strong>
                        <span>{product.category?.name || "Product"}</span>
                        <small>
                          ₹{Number(product.price).toFixed(2)} each
                        </small>
                      </div>

                      <div className="cart-item-right">
                        <div className="cart-quantity">
                          <button
                            aria-label={`Decrease quantity of ${product.name}`}
                            onClick={() =>
                              updateQuantity(product.productId, -1)
                            }
                          >
                            −
                          </button>

                          <span>{product.quantity}</span>

                          <button
                            aria-label={`Increase quantity of ${product.name}`}
                            disabled={
                              Number.isFinite(Number(product.stockQuantity)) &&
                              product.quantity >= Number(product.stockQuantity)
                            }
                            onClick={() =>
                              updateQuantity(product.productId, 1)
                            }
                          >
                            +
                          </button>
                        </div>

                        <strong>
                          ₹{(
                            Number(product.price) * product.quantity
                          ).toFixed(2)}
                        </strong>

                        <button
                          className="remove-cart-item"
                          onClick={() => removeFromCart(product.productId)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <strong>₹{cartSubtotal.toFixed(2)}</strong>
                  </div>

                  <div>
                    <span>Delivery</span>
                    <span className="delivery-note">
                      Calculated at checkout
                    </span>
                  </div>

                  <div className="cart-grand-total">
                    <strong>Order total</strong>
                    <strong>₹{cartSubtotal.toFixed(2)}</strong>
                  </div>
                </div>

                <button className="login-button" onClick={handleCheckout}>
                  {loggedIn ? "Proceed to checkout" : "Login to checkout"}
                </button>

                {!loggedIn && (
                  <p className="login-copy">
                    You can shop freely. Sign in is required only
                    when proceeding to checkout.
                  </p>
                )}
              </div>
            )}
          </section>
        </main>
      )}

      <footer>Marketly · React frontend · Spring Boot API</footer>

      {showLogoutConfirm && (
        <div
          className="logout-modal-overlay"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <section
            className="logout-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="logout-modal-icon">!</div>

            <h2 id="logout-title">Are you sure you want to log out?</h2>

            <p>
              You will be signed out of your Marketly account.
              Your shopping cart will remain saved on this device.
            </p>

            <div className="logout-modal-actions">
              <button
                className="logout-cancel-button"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Cancel
              </button>

              <button
                className="logout-confirm-button"
                onClick={confirmLogout}
              >
                Yes, log out
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
