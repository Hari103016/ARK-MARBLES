import { Outlet, NavLink, Link, useNavigate, useLocation } from "react-router-dom";

import {
  UserRound,
  MapPin,
  Heart,
  Package,
  Search,
  ShoppingCart,
  Settings,
  Bell,
  Headset,
  Info,
  ShieldCheck,
  FileText,
  LogOut,
  House,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import "./AccountLayout.css";

import StoreMobileBottomNav from "../components/common/store/StoreMobileBottomNav";

const accountLinks = [
  { label: "Account Overview", path: "/account", icon: House, end: true },
  { label: "My Orders", path: "/account/orders", icon: Package },
  { label: "My Wishlist", path: "/account/wishlist", icon: Heart },
  { label: "My Addresses", path: "/account/addresses", icon: MapPin },
  { label: "Account Settings", path: "/account/profile", icon: Settings },
  { label: "Notifications", path: "/account/notifications", icon: Bell },
  { label: "Help & Support", path: "/account/help", icon: Headset },
  { label: "About Us", path: "/account/about", icon: Info },
  { label: "Privacy Policy", path: "/account/privacy", icon: ShieldCheck },
  { label: "Terms & Conditions", path: "/account/terms", icon: FileText },
];

export default function AccountLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const isAccountOverview = location.pathname === "/account";

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <div className="account-layout">
      {/* HEADER */}
      <header className="store-account-header">
        <Link
          to="/"
          className="store-account-brand"
          aria-label="ARK MARBLES home"
        >
          <span className="store-account-brand-mark">A</span>
          <span>ARK MARBLES</span>
        </Link>

        <nav className="store-account-main-nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/marbles">Marbles</Link>
          <Link to="/construction">Construction</Link>
          <Link to="/gallery">Projects</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </nav>

        <div className="store-account-actions">
          <button
            type="button"
            aria-label="Search"
            className="store-account-icon-button"
          >
            <Search size={25} />
          </button>

          <Link
            to="/account/wishlist"
            aria-label="Wishlist"
            className="store-account-icon-button"
          >
            <Heart size={27} />
          </Link>

          <Link
            to="/cart"
            aria-label="Cart"
            className="store-account-icon-button"
          >
            <ShoppingCart size={27} />
          </Link>

          <Link
            to="/account"
            aria-label="My account"
            className="store-account-user-button"
          >
            <UserRound size={23} />
          </Link>
        </div>
      </header>

      {/* ACCOUNT TITLE */}
      <section className="account-title-band">
        <h1>
          My <span>Account</span>
        </h1>

        <p>Manage your profile, orders and preferences.</p>
      </section>

      {/* ACCOUNT CONTENT */}
      <div
        className={`account-content ${
          !isAccountOverview ? "account-subpage-open" : ""
        }`}
      >
        {/* SIDEBAR */}
        <aside className="account-sidebar">
          <nav
            className="account-sidebar-navigation"
            aria-label="Account navigation"
          >
            {accountLinks.map(({ label, path, icon: Icon, end }) => (
              <NavLink
                key={label}
                to={path}
                end={end}
                className={({ isActive }) =>
                  `account-nav-link${isActive ? " active" : ""}`
                }
              >
                <Icon
                  className="account-nav-icon"
                  size={27}
                  strokeWidth={1.8}
                />

                <span className="account-nav-text">{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="account-sidebar-divider" />

          <button
            type="button"
            className="account-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={25} />
            <span>Log Out</span>
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <main className="account-page">
          {/* MOBILE BACK BUTTON */}
          {!isAccountOverview && (
            <Link to="/account" className="mobile-account-back">
              ← Back to Account Menu
            </Link>
          )}

          <Outlet />
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      <StoreMobileBottomNav />
    </div>
  );
}