
function ProductCard({ product, addToCart, onViewDetails }) {
  const price = Number(product.price);
  const stock = Number(product.stockQuantity);
  const inStock = Number.isFinite(stock) && stock > 0;

  return (
    <article className="product-card">
      <div className="product-image">
        <div className="product-image-placeholder">
          <span>MARKETLY</span>
          <strong>{product.category?.name || "PRODUCT"}</strong>
          <small>{product.name}</small>
        </div>

        <span className={`product-stock-badge ${!inStock ? "out" : ""}`}>
          {inStock ? `${stock} in stock` : "Out of stock"}
        </span>
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.category?.name || "COLLECTION"}</span>
          <span>#{product.productId}</span>
        </div>

        <h3>{product.name}</h3>

        <p>
          {product.description || "A useful everyday product from Marketly."}
        </p>

        <div className="product-bottom">
          <div className="product-price">
            <small>PRICE</small>
            <strong>
              ₹{Number.isFinite(price) ? price.toFixed(2) : "0.00"}
            </strong>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={!inStock || !Number.isFinite(price) || price < 0}
          >
            <span>+</span> Add to cart
          </button>
        </div>

        <button
          className="view-details-button"
          onClick={() => onViewDetails(product)}
        >
          View product details →
        </button>
      </div>
    </article>
  );
}

export default ProductCard;