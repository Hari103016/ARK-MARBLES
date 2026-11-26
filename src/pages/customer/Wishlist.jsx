
import { Link } from "react-router-dom";
import { useState } from "react";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Gem,
} from "lucide-react";
import useWishlist from "../../hooks/useWishlist";
import "./Wishlist.css";

function formatCurrency(value) {
  const price = Number(value);

  if (!Number.isFinite(price)) return "Price on request";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price);
}

function getPrice(item) {
  const candidates = [
    item?.price_per_unit,
    item?.selling_price,
    item?.price_per_sqft,
    item?.price_per_sq_ft,
    item?.price_per_square_foot,
    item?.unit_price,
    item?.base_price,
    item?.rate,
    item?.price,
  ];

  const value = candidates.find(
    (candidate) =>
      candidate !== null &&
      candidate !== undefined &&
      candidate !== ""
  );

  return value === undefined ? null : Number(value);
}

function getUnit(item) {
  return (
    item?.unit ||
    item?.price_unit ||
    item?.unit_of_measure ||
    item?.selling_unit ||
    "sq. ft."
  );
}

function getImage(item) {
  return (
    item?.image_url ||
    item?.image ||
    item?.thumbnail_url ||
    (Array.isArray(item?.images) ? item.images[0] : null) ||
    "/images/hero-marble.jpg"
  );
}

export default function Wishlist() {
  const {
    items,
    removeFromWishlist,
    loading,
    userId,
  } = useWishlist();

  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");

  async function handleRemove(id) {
    setError("");
    setRemovingId(id);

    try {
      await removeFromWishlist(id);
    } catch (err) {
      console.error("Wishlist removal error:", err);
      setError("Unable to remove this item. Please try again.");
    } finally {
      setRemovingId(null);
    }
  }

  if (loading) {
    return (
      <main className="wishlist-page">
        <div className="wishlist-container">
          <div className="wishlist-loading">
            <div className="wishlist-loading-spinner" />
            <p>Loading your wishlist...</p>
          </div>
        </div>
      </main>
    );
  }

  if (!userId) {
    return (
      <main className="wishlist-page">
        <div className="wishlist-container">
          <section className="wishlist-empty">
            <div className="wishlist-empty-icon">
              <Heart size={35} />
            </div>

            <span className="wishlist-empty-eyebrow">
              ACCOUNT REQUIRED
            </span>

            <h2>Please log in</h2>

            <p>
              Log in to view and manage your personal marble wishlist.
            </p>

            <Link to="/login" className="wishlist-empty-button">
              Login to Your Account
              <ArrowRight size={17} />
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="wishlist-page">
      <div className="wishlist-container">

        {/* HEADER */}
        <header className="wishlist-header">
          <div className="wishlist-heading-content">
            <span className="wishlist-eyebrow">
              <span className="wishlist-eyebrow-line" />
              YOUR COLLECTION
            </span>

            <h1>My Wishlist</h1>

            <p>
              Keep track of the marble designs you love and
              revisit them whenever you wish.
            </p>
          </div>

          <div className="wishlist-count">
            <Heart size={18} />
            <span>
              {items.length}{" "}
              {items.length === 1 ? "Saved Item" : "Saved Items"}
            </span>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div className="wishlist-error" role="alert">
            <p>{error}</p>
          </div>
        )}

        {/* WISHLIST */}
        {items.length > 0 ? (
          <>
            <div className="wishlist-toolbar">
              <span>
                <strong>{items.length}</strong>{" "}
                {items.length === 1 ? "product" : "products"} saved
              </span>
            </div>

            <div className="wishlist-grid">
              {items.map((item) => {
                const price = getPrice(item);

                return (
                  <article
                    className="wishlist-card"
                    key={item.id}
                  >
                    {/* PRODUCT IMAGE */}
                    <div className="wishlist-card-image">
                      <img
                        className="wishlist-product-image"
                        src={getImage(item)}
                        alt={item.name || "Marble"}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src =
                            "/images/hero-marble.jpg";
                        }}
                      />

                      <span className="wishlist-category-badge">
                        {item.category || "Marble"}
                      </span>

                      <button
                        type="button"
                        className="wishlist-remove-button"
                        title="Remove from wishlist"
                        aria-label={`Remove ${item.name} from wishlist`}
                        disabled={removingId === item.id}
                        onClick={() => handleRemove(item.id)}
                      >
                        {removingId === item.id ? (
                          <span className="wishlist-remove-loader" />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>

                    {/* PRODUCT CONTENT */}
                    <div className="wishlist-card-content">
                      <div className="wishlist-product-top">
                        <h2>{item.name || "Marble Product"}</h2>

                        <p className="wishlist-description">
                          {item.description ||
                            "Explore this premium material from ARK MARBLES."}
                        </p>
                      </div>

                      {/* PRICE */}
                      <div className="wishlist-price-row">
                        <div className="wishlist-price">
                          <span>Starting from</span>

                          <strong>
                            {price === null ||
                            !Number.isFinite(price)
                              ? "Price on request"
                              : formatCurrency(price)}
                          </strong>

                          {price !== null &&
                            Number.isFinite(price) && (
                              <small>/ {getUnit(item)}</small>
                            )}
                        </div>
                      </div>

                      {/* ACTION */}
                      <Link
                        to={`/marbles/${item.id}`}
                        className="wishlist-view-button"
                      >
                        <ShoppingBag size={16} />
                        <span>Explore Product</span>
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          /* EMPTY STATE */
          <section className="wishlist-empty">
            <div className="wishlist-empty-icon">
              <Heart size={35} />
            </div>

            <span className="wishlist-empty-eyebrow">
              YOUR COLLECTION IS EMPTY
            </span>

            <h2>No saved marbles yet</h2>

            <p>
              Explore our collection and save the marble designs
              you love to your wishlist.
            </p>

            <Link
              to="/marbles"
              className="wishlist-empty-button"
            >
              <ShoppingBag size={17} />
              Explore Marbles
              <ArrowRight size={17} />
            </Link>
          </section>
        )}

        {/* FOOTER */}
        <footer className="wishlist-footer">
          <span className="wishlist-footer-line" />
          <Gem size={15} />
          <span>ARK MARBLES</span>
          <span className="wishlist-footer-line" />
        </footer>
      </div>
    </main>
  );
}
