import { NavLink } from "react-router-dom";

import {
  Home,
  Grid3X3,
  Building2,
  Heart,
  ShoppingCart,
  UserRound,
} from "lucide-react";

import useCart from "../../../hooks/useCart";
import { useAuth } from "../../../hooks/useAuth";

export default function StoreMobileBottomNav({ onNavigate }) {
  const { cartCount = 0 } = useCart();
  const { user } = useAuth();

  const mobileLinks = [
    { label: "Home", path: "/", icon: Home, end: true },
    { label: "Marbles", path: "/marbles", icon: Grid3X3, end: true },
    {
      label: "Construction",
      path: "/construction",
      icon: Building2,
      end: true,
    },
    {
      label: "Wishlist",
      path: "/account/wishlist",
      icon: Heart,
      end: true,
    },
    {
      label: "Cart",
      path: "/cart",
      icon: ShoppingCart,
      end: true,
      count: cartCount,
    },
    {
      label: "Account",
      path: user ? "/account" : "/login",
      icon: UserRound,
      end: true,
    },
  ];

  return (
    <nav className="store-mobile-bottom-nav" aria-label="Mobile navigation">
      {mobileLinks.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.label}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              `store-bottom-nav-item ${isActive ? "active" : ""}`
            }
            onClick={onNavigate}
            aria-label={item.label}
          >
            <span className="store-bottom-icon">
              <Icon size={22} strokeWidth={1.9} />

              {item.count > 0 && (
                <span className="store-bottom-count">{item.count}</span>
              )}
            </span>

            <span className="store-bottom-label">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}