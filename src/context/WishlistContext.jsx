
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "../lib/supabase";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [items, setItems] = useState([]);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Detect authenticated user
  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data?.user) {
        setUserId(null);
        setItems([]);
        setLoading(false);
        return;
      }

      setUserId(data.user.id);
    }

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      setUserId(session?.user?.id || null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load wishlist for authenticated user
  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      setLoading(true);

      if (!userId) {
        setItems([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("wishlist_items")
        .select("marble_id, marbles(*)")
        .eq("user_id", userId);

      if (!active) return;

      if (error) {
        console.error("Wishlist loading error:", error);
        setItems([]);
      } else {
        setItems(
          (data || [])
            .map((row) => row.marbles)
            .filter(Boolean)
        );
      }

      setLoading(false);
    }

    loadWishlist();

    return () => {
      active = false;
    };
  }, [userId]);

  // Add product
  const addToWishlist = useCallback(
    async (product) => {
      if (!userId) {
        throw new Error("Please login to save items to your wishlist.");
      }

      if (!product?.id) {
        throw new Error("A valid product is required.");
      }

      const { error } = await supabase
        .from("wishlist_items")
        .insert({
          user_id: userId,
          marble_id: product.id,
        });

      if (error && error.code !== "23505") {
        throw error;
      }

      setItems((current) => {
        if (
          current.some(
            (item) => String(item.id) === String(product.id)
          )
        ) {
          return current;
        }

        return [...current, product];
      });
    },
    [userId]
  );

  // Remove product
  const removeFromWishlist = useCallback(
    async (productId) => {
      if (!userId) return;

      const { error } = await supabase
        .from("wishlist_items")
        .delete()
        .eq("user_id", userId)
        .eq("marble_id", productId);

      if (error) {
        console.error("Wishlist removal error:", error);
        throw error;
      }

      setItems((current) =>
        current.filter(
          (item) => String(item.id) !== String(productId)
        )
      );
    },
    [userId]
  );

  // Toggle product
  const toggleWishlist = useCallback(
    async (product) => {
      if (!userId) {
        throw new Error("Please login to use your wishlist.");
      }

      if (!product?.id) {
        throw new Error("A valid product is required.");
      }

      const exists = items.some(
        (item) => String(item.id) === String(product.id)
      );

      if (exists) {
        await removeFromWishlist(product.id);
      } else {
        await addToWishlist(product);
      }
    },
    [items, userId, addToWishlist, removeFromWishlist]
  );

  // Check product
  const isInWishlist = useCallback(
    (productId) =>
      items.some(
        (item) => String(item.id) === String(productId)
      ),
    [items]
  );

  // Clear wishlist
  const clearWishlist = useCallback(async () => {
    if (!userId) return;

    const { error } = await supabase
      .from("wishlist_items")
      .delete()
      .eq("user_id", userId);

    if (error) throw error;

    setItems([]);
  }, [userId]);

  const value = useMemo(
    () => ({
      items,
      wishlistItems: items,
      wishlistCount: items.length,
      loading,
      userId,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isInWishlist,
      clearWishlist,
    }),
    [
      items,
      loading,
      userId,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
      isInWishlist,
      clearWishlist,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlistContext() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlistContext must be used inside a WishlistProvider."
    );
  }

  return context;
}

export default WishlistContext;
