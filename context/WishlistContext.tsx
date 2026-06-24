"use client";

import { useEffect, useState } from "react";
import { createContext, useContext } from "react";

interface College {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  overview: string;
}

interface WishlistContextType {
  wishlist: string[];
  addToWishlist: (collegeId: string) => Promise<void>;
  removeFromWishlist: (collegeId: string) => Promise<void>;
  isWishlisted: (collegeId: string) => boolean;
  loading: boolean;
  error: string | null;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Fetch user's wishlist from database on mount
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('/api/wishlist', {
          credentials: 'include', // Include cookies for authentication
        });

        if (response.status === 401) {
          // User not authenticated, keep empty wishlist
          setWishlist([]);
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch wishlist');
        }

        const colleges: College[] = await response.json();
        setWishlist(colleges.map(college => college.id));
      } catch (err) {
        console.error('Error fetching wishlist:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        // Fallback to localStorage for backward compatibility
        const saved = localStorage.getItem("college-wishlist");
        if (saved) {
          try {
            setWishlist(JSON.parse(saved));
          } catch (parseError) {
            console.error('Error parsing localStorage wishlist:', parseError);
          }
        }
      } finally {
        setLoading(false);
        setMounted(true);
      }
    };

    fetchWishlist();
  }, []);

  const addToWishlist = async (collegeId: string) => {
    // Optimistic update
    if (!wishlist.includes(collegeId)) {
      setWishlist(prev => [...prev, collegeId]);
    }

    try {
      setError(null);
      
      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ collegeId }),
      });

      if (response.status === 401) {
        throw new Error('Please log in to save colleges to your wishlist');
      }

      if (response.status === 409) {
        // Already in wishlist, no error needed
        return;
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add to wishlist');
      }

      // Update localStorage as backup
      if (mounted) {
        localStorage.setItem("college-wishlist", JSON.stringify([...wishlist, collegeId]));
      }
    } catch (err) {
      console.error('Error adding to wishlist:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      
      // Revert optimistic update on error
      setWishlist(prev => prev.filter(id => id !== collegeId));
      
      // For authentication errors, also clear any localStorage data
      if (err instanceof Error && err.message.includes('log in')) {
        localStorage.removeItem("college-wishlist");
      }
      
      throw err; // Re-throw for UI handling
    }
  };

  const removeFromWishlist = async (collegeId: string) => {
    // Optimistic update
    setWishlist(prev => prev.filter(id => id !== collegeId));

    try {
      setError(null);
      
      const response = await fetch(`/api/wishlist?collegeId=${encodeURIComponent(collegeId)}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.status === 401) {
        throw new Error('Please log in to manage your wishlist');
      }

      if (response.status === 404) {
        // Not in wishlist, no error needed
        return;
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove from wishlist');
      }

      // Update localStorage as backup
      if (mounted) {
        const updatedWishlist = wishlist.filter(id => id !== collegeId);
        localStorage.setItem("college-wishlist", JSON.stringify(updatedWishlist));
      }
    } catch (err) {
      console.error('Error removing from wishlist:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      
      // Revert optimistic update on error
      setWishlist(prev => prev.includes(collegeId) ? prev : [...prev, collegeId]);
      
      // For authentication errors, also clear any localStorage data
      if (err instanceof Error && err.message.includes('log in')) {
        localStorage.removeItem("college-wishlist");
      }
      
      throw err; // Re-throw for UI handling
    }
  };

  const isWishlisted = (collegeId: string) => {
    return wishlist.includes(collegeId);
  };

  return (
    <WishlistContext.Provider 
      value={{ 
        wishlist, 
        addToWishlist, 
        removeFromWishlist, 
        isWishlisted, 
        loading, 
        error 
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return context;
}
