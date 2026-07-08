import { createContext, useState, useEffect, useContext } from "react";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);

  useEffect(() => {
    const items = localStorage.getItem("wishlistItems");
    if (items) {
      setWishlistItems(JSON.parse(items));
    }
  }, []);

  const addToWishlist = (product) => {
    setWishlistItems((prevItems) => {
      const exists = prevItems.find((x) => x._id === product._id);
      if (exists) return prevItems; // already in wishlist

      const newItems = [...prevItems, product];
      localStorage.setItem("wishlistItems", JSON.stringify(newItems));
      return newItems;
    });
  };

  const removeFromWishlist = (id) => {
    setWishlistItems((prevItems) => {
      const newItems = prevItems.filter((x) => x._id !== id);
      localStorage.setItem("wishlistItems", JSON.stringify(newItems));
      return newItems;
    });
  };

  const isInWishlist = (id) => {
    return wishlistItems.some((x) => x._id === id);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
