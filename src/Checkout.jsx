
import { useState } from "react";

function Checkout({ cart, onBack }) {
  const [step, setStep] = useState("address");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [error, setError] = useState("");

  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
  });

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  function updateAddress(event) {
    const { name, value } = event.target;
    setAddress((current) => ({ ...current, [name]: value }));
    setError("");
  }

  function validateAddress() {
    if (
      !address.fullName.trim() ||
      !address.phone.trim() ||
      !address.addressLine.trim() ||
      !address.city.trim() ||
      !address.state.trim() ||
      !address.pincode.trim()
    ) {
      setError("Please complete all delivery address fields.");
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return false;
    }

    if (!/^\d{6}$/.test(address.pincode)) {
      setError("Enter a valid 6-digit PIN code.");
      return false;
    }

    return true;
  }

  function continueToReview(event) {
    event.preventDefault();

    if (!validateAddress()) return;

    setError("");
    setStep("review");
  }

  if (cart.length === 0) {
    return (
      <main className="container checkout-page">
        <h1>Your cart is empty</h1>
        <p>Add products before proceeding to checkout.</p>
        <button className="login-button" onClick={onBack}>
          Back to shopping
        </button>
      </main>
    );
  }

  return (
    <main className="container checkout-page">
      <button className="back-to-shop" onClick={onBack}>
        ← Back to shopping
      </button>

      <p className="eyebrow">MARKETLY CHECKOUT</p>
      <h1>
        {step === "address" && "Delivery details"}
        {step === "review" && "Review your order"}
        {step === "confirmation" && "Checkout demo complete"}
      </h1>

      {step !== "confirmation" && (
        <div className="checkout-steps">
          <span className={step === "address" ? "active" : "completed"}>
            1. Address
          </span>
          <span className={step === "review" ? "active" : ""}>
            2. Review
          </span>
          <span>3. Confirmation</span>
        </div>
      )}

      {step === "address" && (
        <div className="checkout-layout">
          <form className="checkout-card" onSubmit={continueToReview}>
            <h2>Delivery address</h2>

            <label htmlFor="fullName">Full name</label>
            <input
              id="fullName"
              name="fullName"
              value={address.fullName}
              onChange={updateAddress}
              placeholder="Enter recipient name"
            />

            <label htmlFor="phone">Mobile number</label>
            <input
              id="phone"
              name="phone"
              value={address.phone}
              onChange={updateAddress}
              maxLength={10}
              inputMode="numeric"
              placeholder="10-digit mobile number"
            />

            <label htmlFor="addressLine">House / Street address</label>
            <textarea
              id="addressLine"
              name="addressLine"
              value={address.addressLine}
              onChange={updateAddress}
              placeholder="House number, street, area"
              rows={3}
            />

            <div className="checkout-form-row">
              <div>
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  value={address.city}
                  onChange={updateAddress}
                />
              </div>

              <div>
                <label htmlFor="state">State</label>
                <input
                  id="state"
                  name="state"
                  value={address.state}
                  onChange={updateAddress}
                />
              </div>
            </div>

            <label htmlFor="pincode">PIN code</label>
            <input
              id="pincode"
              name="pincode"
              value={address.pincode}
              onChange={updateAddress}
              maxLength={6}
              inputMode="numeric"
              placeholder="6-digit PIN code"
            />

            {error && <p className="checkout-error">{error}</p>}

            <button className="login-button" type="submit">
              Continue to review
            </button>
          </form>

          <OrderSummary cart={cart} subtotal={subtotal} />
        </div>
      )}

      {step === "review" && (
        <div className="checkout-layout">
          <section className="checkout-card">
            <div className="checkout-section-heading">
              <h2>Delivery address</h2>
              <button
                className="checkout-edit-button"
                onClick={() => setStep("address")}
              >
                Edit
              </button>
            </div>

            <p><strong>{address.fullName}</strong></p>
            <p>{address.phone}</p>
            <p>{address.addressLine}</p>
            <p>
              {address.city}, {address.state} - {address.pincode}
            </p>

            <div className="checkout-divider" />

            <h2>Payment method</h2>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
              />
              <span>
                <strong>Cash on Delivery</strong>
                <small>Pay when your order is delivered.</small>
              </span>
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "UPI"}
                onChange={() => setPaymentMethod("UPI")}
              />
              <span>
                <strong>UPI</strong>
                <small>Payment gateway integration required.</small>
              </span>
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === "CARD"}
                onChange={() => setPaymentMethod("CARD")}
              />
              <span>
                <strong>Credit / Debit Card</strong>
                <small>Secure payment integration required.</small>
              </span>
            </label>

            <p className="checkout-demo-note">
              Payment selection is currently a demonstration.
              No payment will be collected.
            </p>

            <button
              className="login-button"
              onClick={() => setStep("confirmation")}
            >
              Complete checkout demo
            </button>

            <button
              className="checkout-secondary-button"
              onClick={() => setStep("address")}
            >
              Back to address
            </button>
          </section>

          <OrderSummary cart={cart} subtotal={subtotal} />
        </div>
      )}

      {step === "confirmation" && (
        <section className="checkout-confirmation">
          <div className="checkout-success-icon">✓</div>
          <h2>Checkout demonstration completed!</h2>
          <p>
            Your address and selected payment method were reviewed.
            No actual order was submitted and no payment was processed.
          </p>

          <div className="checkout-confirmation-details">
            <p><strong>Recipient:</strong> {address.fullName}</p>
            <p><strong>Payment selection:</strong> {paymentMethod}</p>
            <p><strong>Order total:</strong> ₹{subtotal.toFixed(2)}</p>
          </div>

          <button className="login-button" onClick={onBack}>
            Return to shopping
          </button>
        </section>
      )}
    </main>
  );
}

function OrderSummary({ cart, subtotal }) {
  return (
    <aside className="checkout-summary">
      <h2>Order summary</h2>

      {cart.map((item) => (
        <div className="checkout-summary-item" key={item.productId}>
          <div>
            <strong>{item.name}</strong>
            <small>Quantity: {item.quantity}</small>
          </div>
          <strong>
            ₹{(Number(item.price) * item.quantity).toFixed(2)}
          </strong>
        </div>
      ))}

      <div className="checkout-summary-total">
        <span>Subtotal</span>
        <strong>₹{subtotal.toFixed(2)}</strong>
      </div>

      <div className="checkout-summary-total">
        <span>Delivery</span>
        <span>Not calculated</span>
      </div>

      <div className="checkout-summary-grand">
        <strong>Order total</strong>
        <strong>₹{subtotal.toFixed(2)}</strong>
      </div>
    </aside>
  );
}

export default Checkout;