import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchProperties } from '../services/propertyService';

const StoreContext = createContext(null);

const CART_STORAGE_KEY = 'rentInsteadCart';
const BOOKING_STORAGE_KEY = 'rentInsteadBookings';
const WISHLIST_STORAGE_KEY = 'rentInsteadWishlist';
const REVIEW_STORAGE_KEY = 'rentInsteadProductReviews';

const getStoredReviews = () => {
  if (typeof window === 'undefined') return [];

  try {
    const saved = JSON.parse(localStorage.getItem(REVIEW_STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const mapPropertyToProduct = (property = {}) => {
  const imageUrl = property.imageUrl || property.images?.[0] || '';
  const images = Array.isArray(property.images) && property.images.length > 0
    ? property.images
    : imageUrl
      ? [imageUrl]
      : [];

  return {
    id: property._id || property.id || '',
    title: property.title || 'Untitled listing',
    description: property.description || 'No description provided yet.',
    category: property.category || 'general',
    location: property.address || property.location || 'Unknown location',
    image: imageUrl,
    imageUrl,
    images,
    pricePerDay: Number(property.rent ?? property.price ?? 0),
    price: Number(property.rent ?? property.price ?? 0),
    rating: Number(property.rating || 0),
    reviews: Number(property.reviews || 0),
    availability: property.availability ?? true,
    status: property.status || 'pending',
    featured: property.featured ?? false,
    bedrooms: property.bedrooms ?? 0,
    bathrooms: property.bathrooms ?? 0,
    rawProperty: property,
  };
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [bookings, setBookings] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(BOOKING_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [reviews, setReviews] = useState(getStoredReviews);
  const [liveProperties, setLiveProperties] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');

  const loadProperties = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');

    try {
      const properties = await fetchProperties();
      setLiveProperties(Array.isArray(properties) ? properties : []);
    } catch (error) {
      setProductsError(error.message || 'Unable to load live listings right now.');
      setLiveProperties([]);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviews));
  }, [reviews]);

  const products = useMemo(() => {
    return liveProperties.map((property) => {
      const product = mapPropertyToProduct(property);
      const productReviews = reviews.filter((review) => review.productId === product.id);

      if (productReviews.length === 0) {
        return product;
      }

      const totalRating = productReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
      const baseReviewCount = Number(product.reviews) || 0;
      const updatedCount = baseReviewCount + productReviews.length;
      const updatedRating = (Number(product.rating || 0) * baseReviewCount + totalRating) / updatedCount;

      return {
        ...product,
        rating: Number(updatedRating.toFixed(1)),
        reviews: updatedCount,
      };
    });
  }, [liveProperties, reviews]);

  const productById = (id) => products.find((product) => String(product.id) === String(id));

  const addToCart = (product) => {
    if (!product?.id) return;
    setCart((prevCart) => {
      if (prevCart.some((item) => String(item.id) === String(product.id))) return prevCart;
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => String(item.id) !== String(productId)));
  };

  const clearCart = () => setCart([]);

  const isInCart = (productId) => cart.some((item) => String(item.id) === String(productId));

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + (item.quantity || 1), 0), [cart]);
  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + (item.pricePerDay || 0) * (item.quantity || 1), 0),
    [cart]
  );

  const bookingsCount = bookings.length;

  const addBooking = ({ productId, checkIn, checkOut, guests, name, email, phone, message, totalPrice }) => {
    const product = productById(productId);
    if (!product) return null;

    const nextBooking = {
      id: `booking-${Date.now()}`,
      productId,
      productTitle: product.title,
      image: product.image || product.imageUrl,
      location: product.location,
      pricePerDay: product.pricePerDay,
      checkIn,
      checkOut,
      guests,
      name,
      email,
      phone,
      message,
      totalPrice,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    setBookings((prev) => [...prev, nextBooking]);
    return nextBooking;
  };

  const submitReview = ({ bookingId, productId, productTitle, rating, comment, customerName, customerEmail, location }) => {
    const existingReview = reviews.find((review) => review.bookingId === bookingId);
    if (existingReview) {
      return existingReview;
    }

    const nextReview = {
      id: `review-${Date.now()}`,
      bookingId,
      productId,
      productTitle,
      rating: Number(rating),
      comment: comment.trim(),
      customerName: customerName || 'Guest',
      customerEmail: customerEmail || '',
      location: location?.trim() || '',
      createdAt: new Date().toISOString(),
    };

    setReviews((prev) => [...prev, nextReview]);
    return nextReview;
  };

  const getReviewForBooking = (bookingId) => reviews.find((review) => review.bookingId === bookingId);

  const getProductReviewSummary = (productId) => {
    const productReviewEntries = reviews.filter((review) => review.productId === productId);
    if (productReviewEntries.length === 0) {
      return { average: null, count: 0 };
    }

    const average = productReviewEntries.reduce((sum, review) => sum + Number(review.rating || 0), 0) / productReviewEntries.length;
    return { average: Number(average.toFixed(1)), count: productReviewEntries.length };
  };

  const toggleWishlist = (productId) => {
    setWishlist((prevWishlist) => {
      if (prevWishlist.includes(productId)) {
        return prevWishlist.filter((id) => id !== productId);
      }
      return [...prevWishlist, productId];
    });
  };

  const isWishlisted = (productId) => wishlist.includes(productId);

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        bookings,
        wishlist,
        productsLoading,
        productsError,
        refreshProducts: loadProperties,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        cartCount,
        cartTotal,
        bookingsCount,
        addBooking,
        submitReview,
        getReviewForBooking,
        getProductReviewSummary,
        toggleWishlist,
        isWishlisted,
        productById,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
