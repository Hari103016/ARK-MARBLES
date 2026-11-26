import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound, Package, Heart, MapPin, ArrowRight,
  Clock, CheckCircle2, RefreshCw, AlertCircle, Pencil,
  Settings, Bell, Headset, Info, ShieldCheck, FileText,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import "./CustomerDashboard.css";

const dashboardItems = [
  { title: "My Orders", description: "Track and manage your orders", icon: Package, link: "/account/orders" },
  { title: "My Wishlist", description: "View your saved products", icon: Heart, link: "/account/wishlist" },
  { title: "My Addresses", description: "Manage delivery addresses", icon: MapPin, link: "/account/addresses" },
  { title: "Account Settings", description: "Update password and preferences", icon: Settings, link: "/account/profile" },
  { title: "Notifications", description: "Order updates and offers", icon: Bell, link: "/account/notifications", unavailable: true },
  { title: "Help & Support", description: "Get assistance or raise a query", icon: Headset, link: "/contact", unavailable: true },
  { title: "About Us", description: "Learn more about ARK Marbles", icon: Info, link: "/about", unavailable: true },
  { title: "Privacy Policy", description: "Read our privacy policy", icon: ShieldCheck, link: "/privacy-policy", unavailable: true },
  { title: "Terms & Conditions", description: "View terms of use", icon: FileText, link: "/terms", unavailable: true },
];

const accountItems = dashboardItems.slice(0, 4);
const supportItems = dashboardItems.slice(4);

function getCustomerName(user) {
  const metadata = user?.user_metadata || {};
  const name =
    metadata.full_name ||
    metadata.name ||
    metadata.display_name ||
    localStorage.getItem("customerName");

  return name?.trim() || "Valued Customer";
}

function getStatusInfo(status) {
  const value = String(status || "Pending").trim();
  const normalized = value.toLowerCase();

  if (["delivered", "completed"].includes(normalized))
    return { label: value, className: "dashboard-status-success", Icon: CheckCircle2 };

  if (["cancelled", "canceled", "rejected", "failed"].includes(normalized))
    return { label: value, className: "dashboard-status-cancelled", Icon: AlertCircle };

  if (["shipped", "dispatched", "out for delivery"].includes(normalized))
    return { label: value, className: "dashboard-status-shipped", Icon: Package };

  if (["processing", "confirmed", "paid", "in progress"].includes(normalized))
    return { label: value, className: "dashboard-status-processing", Icon: RefreshCw };

  return { label: value, className: "dashboard-status-pending", Icon: Clock };
}

function DashboardItem({ item }) {
  const { title, description, icon: Icon, link, unavailable } = item;

  const content = (
    <>
      <Icon
        className="customer-dashboard-icon"
        size={22}
        strokeWidth={1.7}
      />

      <div className="customer-dashboard-card-copy">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <ArrowRight
        className="customer-card-arrow"
        size={20}
      />
    </>
  );

  if (unavailable) {
    return (
      <div
        className="customer-dashboard-card customer-dashboard-card-disabled"
        key={title}
        aria-label={`${title} page is not configured`}
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      to={link}
      className="customer-dashboard-card"
      key={title}
    >
      {content}
    </Link>
  );
}

export default function CustomerDashboard() {
  const [customer, setCustomer] = useState({
    name: "Valued Customer",
    email: "",
  });

  const [stats, setStats] = useState({
    orders: 0,
    pendingOrders: 0,
    enquiries: 0,
    wishlist: 0,
    addresses: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setCustomer({ name: "Valued Customer", email: "" });
        setStats({
          orders: 0,
          pendingOrders: 0,
          enquiries: 0,
          wishlist: 0,
          addresses: 0,
        });
        setRecentOrders([]);
        setError("Your session could not be verified. Please sign in again.");
        return;
      }

      setCustomer({
        name: getCustomerName(user),
        email: user.email || "",
      });

      const [
        ordersResult,
        enquiriesResult,
        pendingResult,
        recentResult,
        wishlistResult,
        addressesResult,
      ] = await Promise.all([
        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("customer_id", user.id),

        supabase
          .from("quotations")
          .select("id", { count: "exact", head: true })
          .eq("customer_id", user.id),

        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("customer_id", user.id)
          .in("status", ["pending", "processing", "confirmed"]),

        supabase
          .from("orders")
          .select("id, order_number, status, total_amount, created_at")
          .eq("customer_id", user.id)
          .order("created_at", { ascending: false })
          .limit(5),

        supabase
          .from("wishlist_items")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),

        supabase
          .from("customer_addresses")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
      ]);

      if (ordersResult.error) throw ordersResult.error;
      if (enquiriesResult.error) throw enquiriesResult.error;
      if (pendingResult.error) throw pendingResult.error;
      if (recentResult.error) throw recentResult.error;
      if (wishlistResult.error) throw wishlistResult.error;
      if (addressesResult.error) throw addressesResult.error;

      setStats({
        orders: ordersResult.count ?? 0,
        pendingOrders: pendingResult.count ?? 0,
        enquiries: enquiriesResult.count ?? 0,
        wishlist: wishlistResult.count ?? 0,
        addresses: addressesResult.count ?? 0,
      });

      setRecentOrders(recentResult.data || []);
    } catch (err) {
      console.error("Unable to load customer dashboard:", err);

      setError(
        err.message ||
          "We could not load your account information. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="customer-dashboard">

      {/* Profile Card */}
      <section className="customer-profile-card">
        <div className="customer-profile-avatar">
          <UserRound size={43} strokeWidth={1.5} />
        </div>

        <div className="customer-profile-divider" />

        <div className="customer-profile-details">
          <h2>{customer.name}</h2>
          <p>{customer.email || "Email address unavailable"}</p>
        </div>

        <Link
          to="/account/profile"
          className="customer-edit-profile"
        >
          <Pencil size={19} />
          Edit Profile
        </Link>
      </section>

      {/* Error */}
      {error && (
        <div className="customer-dashboard-alert" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={loadDashboard}>
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <section
        className="customer-stats-grid"
        aria-label="Account statistics"
      >
        <article className="customer-stat-card">
          <Package size={42} strokeWidth={1.7} />
          <div>
            <strong>{loading ? "—" : stats.orders}</strong>
            <span>Orders</span>
          </div>
        </article>

        <article className="customer-stat-card">
          <Heart size={44} strokeWidth={1.7} />
          <div>
            <strong>{loading ? "—" : stats.wishlist}</strong>
            <span>Wishlist</span>
          </div>
        </article>

        <article className="customer-stat-card">
          <MapPin size={44} strokeWidth={1.7} />
          <div>
            <strong>{loading ? "—" : stats.addresses}</strong>
            <span>Addresses</span>
          </div>
        </article>
      </section>

      {/* Account and Support Lists */}
      <section
        className="customer-dashboard-grid"
        aria-label="Account navigation"
      >

        {/* ACCOUNT */}
        <div className="customer-dashboard-group customer-account-group">
          <h3 className="customer-dashboard-group-title">
            ACCOUNT
          </h3>

          {accountItems.map((item) => (
            <DashboardItem item={item} key={item.title} />
          ))}
        </div>

        {/* SUPPORT & INFORMATION */}
        <div className="customer-dashboard-group customer-support-group">
          <h3 className="customer-dashboard-group-title">
            SUPPORT &amp; INFORMATION
          </h3>

          {supportItems.map((item) => (
            <DashboardItem item={item} key={item.title} />
          ))}
        </div>

      </section>
    </div>
  );
}