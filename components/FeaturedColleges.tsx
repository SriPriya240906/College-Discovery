"use client";

import Link from "next/link";
import { useWishlist } from "../context/WishlistContext";
import { useState } from "react";

interface College {
  id: string;
  name: string;
  location: string;
  rating: number;
  overview: string;
}

export function FeaturedColleges({
  colleges,
}: {
  colleges: College[];
}) {
  const { isWishlisted, addToWishlist, removeFromWishlist } = useWishlist();
  const [wishlistErrors, setWishlistErrors] = useState<Record<string, string>>({});

  const handleWishlistToggle = async (e: React.MouseEvent, collegeId: string) => {
    e.preventDefault(); // Prevent navigation when clicking the heart button
    e.stopPropagation();
    
    try {
      setWishlistErrors(prev => ({ ...prev, [collegeId]: '' }));
      
      if (isWishlisted(collegeId)) {
        await removeFromWishlist(collegeId);
      } else {
        await addToWishlist(collegeId);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update wishlist';
      setWishlistErrors(prev => ({ ...prev, [collegeId]: errorMessage }));
    }
  };

  const featured = [...colleges]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  if (featured.length === 0) return null;

  return (
    <div className="mb-12">
      <h2 className="text-3xl font-bold mb-6 flex items-center gap-2 text-white">
        🌟 Top Rated Colleges
      </h2>

      <div className="grid md:grid-cols-3 gap-6">
        {featured.map((college, index) => (
          <Link
            key={college.id}
            href={`/colleges/${college.id}`}
          >
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg shadow-lg p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 border-t-4 border-yellow-500 border border-gray-700 cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl font-bold text-yellow-400">
                  #{index + 1}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleWishlistToggle(e, college.id)}
                    className="text-2xl hover:scale-110 transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-red-400 rounded-full p-1"
                    aria-label={isWishlisted(college.id) ? "Remove from wishlist" : "Add to wishlist"}
                    title={isWishlisted(college.id) ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    {isWishlisted(college.id) ? "❤️" : "🤍"}
                  </button>
                  
                  <span className="text-2xl">
                    ⭐
                  </span>
                </div>
              </div>

              <h3 className="text-xl font-bold text-white mb-2">
                {college.name}
              </h3>

              <p className="text-gray-400 mb-2">
                📍 {college.location}
              </p>

              <p className="text-yellow-400 font-semibold mb-3">
                ⭐ {college.rating} / 5
              </p>

              <p className="text-gray-300 line-clamp-2 mb-4 text-sm">
                {college.overview}
              </p>

              {wishlistErrors[college.id] && (
                <p className="text-red-400 text-xs mb-2">
                  {wishlistErrors[college.id]}
                </p>
              )}

              <span className="inline-block bg-yellow-900 text-yellow-300 px-3 py-1 rounded-full text-sm font-semibold hover:bg-yellow-800 transition">
                View College →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
