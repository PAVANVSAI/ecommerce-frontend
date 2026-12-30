
import { useState } from "react";

function ProductDetails({ product, onBack, addToCart }) {
  const price = Number(product.price);
  const stock = Number(product.stockQuantity);
  const inStock = Number.isFinite(stock) && stock > 0;
  const [quantity, setQuantity] = useState(1);

  function handleAddToCart() {
    addToCart(product, quantity);
    onBack();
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

          <button className="logout-button" onClick={onBack}>
            Back to shopping
          </button>
        </div>
      </header>

      <main className="container product-details">
        <button className="details-back" onClick={onBack}>
          ← Back to products
        </button>

        <div className="details-layout">
          <div className="details-image">
            <div className="details-image-placeholder">
              <span>MARKETLY</span>
              <strong>{product.category?.name || "PRODUCT"}</strong>
              <small>{product.name}</small>
            </div>
          </div>

          <div className="details-info">
            <span className="details-label">
              {product.category?.name || "MARKETLY COLLECTION"}
            </span>

            <h1>{product.name}</h1>

            <p className="details-description">
              {product.description ||
                "A useful everyday product from Marketly."}
            </p>

            <div className="details-price">
              ₹{Number.isFinite(price) ? price.toFixed(2) : "0.00"}
            </div>

            <span className={`details-stock ${!inStock ? "out" : ""}`}>
              ● {inStock ? `${stock} units available` : "Out of stock"}
            </span>

            <div className="details-divider" />

            {inStock && (
              <div className="details-quantity">
                <span>Quantity</span>
                <div className="cart-quantity">
                  <button
                    onClick={() =>
                      setQuantity((current) => Math.max(1, current - 1))
                    }
                    disabled={quantity <= 1}
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    onClick={() =>
                      setQuantity((current) => Math.min(stock, current + 1))
                    }
                    disabled={quantity >= stock}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <button
              className="details-add-button"
              onClick={handleAddToCart}
              disabled={
                !inStock ||
                !Number.isFinite(price) ||
                price < 0 ||
                quantity > stock
              }
            >
              + Add {quantity} to cart
            </button>

            <p className="details-product-id">
              Product ID: #{product.productId}
            </p>
          </div>
        </div>
      </main>

      <footer>Marketly · React frontend · Spring Boot API</footer>
    </div>
  );
}

export default ProductDetails;