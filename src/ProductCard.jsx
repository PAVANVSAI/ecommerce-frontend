function ProductCard({ product, addToCart }) {
  return (
    <article className="product-card">
      <div className="product-image">
        <img src="https://via.placeholder.com/600x420?text=Product" alt={product.name} />
      </div>
      <div className="product-body">
        <div className="product-meta">
          <span>IN STOCK</span>
          <span>#{product.productId}</span>
        </div>
        <h3>{product.name}</h3>
        <p>{product.description || "A useful everyday product."}</p>
        <div className="product-bottom">
          <strong>₹{Number(product.price).toFixed(2)}</strong>
          <button onClick={() => addToCart(product)}>Add to cart</button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
