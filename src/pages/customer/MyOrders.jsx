
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  ShoppingBag,
  RefreshCw,
  PackageX,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import "./MyOrders.css";

/* ============================================
   HELPERS
============================================ */

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function normalizeStatus(status) {
  return String(status || "Pending")
    .trim()
    .toLowerCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ");
}

function getStatusLabel(status) {
  const value = normalizeStatus(status);

  if (value === "completed") return "Delivered";
  if (value === "dispatched") return "Shipped";

  return String(status || "Pending")
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusClass(status) {
  const value = normalizeStatus(status);

  if (["delivered", "completed"].includes(value)) {
    return "delivered";
  }

  if (["shipped", "dispatched", "out for delivery"].includes(value)) {
    return "shipped";
  }

  if (["processing", "confirmed"].includes(value)) {
    return "processing";
  }

  if (["cancelled", "canceled"].includes(value)) {
    return "cancelled";
  }

  return "pending";
}

/* ============================================
   MARBLE THUMBNAIL
============================================ */

function MarbleThumbnail({ name }) {
  const marbleName = String(name || "").toLowerCase();

  let marbleClass = "marble-default";

  if (marbleName.includes("rosso")) {
    marbleClass = "marble-rosso";
  } else if (
    marbleName.includes("carrara") ||
    marbleName.includes("white")
  ) {
    marbleClass = "marble-carrara";
  } else if (
    marbleName.includes("galaxy") ||
    marbleName.includes("black")
  ) {
    marbleClass = "marble-galaxy";
  } else if (
    marbleName.includes("gold") ||
    marbleName.includes("yellow")
  ) {
    marbleClass = "marble-gold";
  }

  return (
    <div className={`my-order-marble ${marbleClass}`}>
      <div className="marble-vein marble-vein-1" />
      <div className="marble-vein marble-vein-2" />
      <div className="marble-vein marble-vein-3" />
    </div>
  );
}

/* ============================================
   STATUS BADGE
============================================ */

function StatusBadge({ status }) {
  const statusClass = getStatusClass(status);

  return (
    <span className={`my-order-status ${statusClass}`}>
      <span className="my-order-status-dot" />
      {getStatusLabel(status)}
    </span>
  );
}

/* ============================================
   ORDER CARD DATA HELPERS
============================================ */

function getOrderNumber(order) {
  return (
    order.order_number ||
    order.order_code ||
    `#${String(order.id).slice(0, 8)}`
  );
}

function getOrderProductName(order) {
  return (
    order.product_name ||
    order.marble_name ||
    order.name ||
    order.items?.[0]?.product_name ||
    order.items?.[0]?.name ||
    "Marble Order"
  );
}

function getOrderQuantity(order) {
  if (order.quantity_label) return order.quantity_label;

  if (order.items && Array.isArray(order.items)) {
    const totalQuantity = order.items.reduce(
      (sum, item) => sum + (Number(item.quantity) || 1),
      0
    );

    return `${totalQuantity} item${totalQuantity !== 1 ? "s" : ""}`;
  }

  const quantity = Number(order.quantity);

  if (quantity > 0) {
    return `${quantity} ${quantity === 1 ? "item" : "items"}`;
  }

  return "Marble Order";
}

function getOrderAmount(order) {
  return (
    order.total_amount ??
    order.total ??
    order.amount ??
    order.grand_total ??
    0
  );
}

/* ============================================
   MAIN COMPONENT
============================================ */

export default function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ============================================
     FETCH CUSTOMER ORDERS
  ============================================ */

  async function fetchOrders() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setOrders([]);
        setError("Please log in to view your orders.");
        return;
      }

      const { data, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      setOrders(data || []);
    } catch (err) {
      console.error("My Orders fetch error:", err);

      setOrders([]);
      setError(err.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  /* ============================================
     FILTER
  ============================================ */

  const filters = ["All", "Processing", "Shipped", "Delivered"];

  const filteredOrders = useMemo(() => {
    if (activeFilter === "All") return orders;

    return orders.filter((order) => {
      const status = normalizeStatus(order.status);

      if (activeFilter === "Delivered") {
        return ["delivered", "completed"].includes(status);
      }

      if (activeFilter === "Shipped") {
        return [
          "shipped",
          "dispatched",
          "out for delivery",
        ].includes(status);
      }

      if (activeFilter === "Processing") {
        return ["processing", "confirmed"].includes(status);
      }

      return status === normalizeStatus(activeFilter);
    });
  }, [orders, activeFilter]);

  const filterCounts = useMemo(() => {
    return {
      All: orders.length,
      Processing: orders.filter((order) =>
        ["processing", "confirmed"].includes(
          normalizeStatus(order.status)
        )
      ).length,
      Shipped: orders.filter((order) =>
        [
          "shipped",
          "dispatched",
          "out for delivery",
        ].includes(normalizeStatus(order.status))
      ).length,
      Delivered: orders.filter((order) =>
        ["delivered", "completed"].includes(
          normalizeStatus(order.status)
        )
      ).length,
    };
  }, [orders]);

  /* ============================================
     VIEW DETAILS
  ============================================ */

  function handleViewDetails(order) {
    navigate(`/account/orders/${order.id}`, {
      state: { order },
    });
  }

  /* ============================================
     LOADING
  ============================================ */

  if (loading) {
    return (
      <div className="my-orders-page">
        <div className="my-orders-container">
          <div className="my-orders-state">
            <RefreshCw size={25} className="my-orders-spin" />
            <p>Loading your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================
     MAIN UI
  ============================================ */

  return (
    <div className="my-orders-page">
      <div className="my-orders-container">

        {/* HEADER */}

        <header className="my-orders-header">
          <div>
            <span className="my-orders-eyebrow">
              ARK MARBLES
            </span>

            <h1>My Orders</h1>

            <p>
              Track your marble orders and check their delivery status.
            </p>
          </div>

          <div className="my-orders-count">
            <ShoppingBag size={17} />
            <span>
              {orders.length}{" "}
              {orders.length === 1 ? "Order" : "Orders"}
            </span>
          </div>
        </header>

        {/* ERROR */}

        {error && (
          <div className="my-orders-error">
            <PackageX size={20} />
            <p>{error}</p>

            <button onClick={fetchOrders} type="button">
              Retry
            </button>
          </div>
        )}

        {/* FILTERS */}

        {!error && orders.length > 0 && (
          <div className="my-orders-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`my-orders-filter ${
                  activeFilter === filter ? "active" : ""
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                <span>{filter}</span>

                <span className="my-orders-filter-count">
                  {filterCounts[filter]}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* ORDERS */}

        {!error && orders.length > 0 && (
          <div className="my-orders-list">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => {
                const productName = getOrderProductName(order);
                const orderNumber = getOrderNumber(order);
                const quantity = getOrderQuantity(order);
                const amount = getOrderAmount(order);

                return (
                  <article
                    className="my-order-card"
                    key={order.id}
                  >
                    {/* MARBLE */}

                    <MarbleThumbnail name={productName} />

                    {/* DETAILS */}

                    <div className="my-order-details">
                      <div className="my-order-meta">
                        <span className="my-order-number">
                          Order {orderNumber}
                        </span>

                        <span className="my-order-date">
                          <CalendarDays size={13} />
                          {formatDate(order.created_at)}
                        </span>
                      </div>

                      <h3>{productName}</h3>

                      <p className="my-order-description">
                        {quantity}
                        <span>•</span>
                        Natural Stone
                      </p>
                    </div>

                    {/* AMOUNT */}

                    <div className="my-order-amount">
                      <span>Order Total</span>
                      <strong>{formatMoney(amount)}</strong>
                    </div>

                    {/* STATUS */}

                    <div className="my-order-status-wrapper">
                      <StatusBadge status={order.status} />
                    </div>

                    {/* BUTTON */}

                    <button
                      type="button"
                      className="my-order-view-button"
                      onClick={() => handleViewDetails(order)}
                    >
                      View Details
                      <ArrowRight size={16} />
                    </button>
                  </article>
                );
              })
            ) : (
              <div className="my-orders-empty-filter">
                <PackageX size={35} />
                <h3>No {activeFilter} orders</h3>
                <p>
                  You don't have any orders in this category.
                </p>
              </div>
            )}
          </div>
        )}

        {/* NO ORDERS */}

        {!error && orders.length === 0 && (
          <div className="my-orders-empty">
            <div className="my-orders-empty-icon">
              <ShoppingBag size={35} />
            </div>

            <h2>No orders yet</h2>

            <p>
              You haven't placed any orders yet. Explore our marble
              collection to find the perfect stone for your space.
            </p>

            <button
              type="button"
              className="my-orders-shop-button"
              onClick={() => navigate("/marbles")}
            >
              Explore Marbles
              <ArrowRight size={17} />
            </button>
          </div>
        )}

        {/* FOOTER */}

        <footer className="my-orders-footer">
          <span>ARK MARBLES</span>
          <span>Natural Stone · Timeless Beauty</span>
        </footer>
      </div>
    </div>
  );
}
