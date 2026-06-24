"use client";

import { useWishlist } from "@/context/WishlistContext";
import Link from "next/link";
import { useEffect, useState } from "react";

interface College {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  overview: string;
}

export default function WishlistPage() {
  const { wishlist, removeFromWishlist, loading: wishlistLoading } = useWishlist();
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);

  const handleRemoveFromWishlist = async (collegeId: string) => {
    try {
      await removeFromWishlist(collegeId);
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
      // Could show a toast notification here if needed
    }
  };

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const res = await fetch("/api/colleges");
        const data = await res.json();
        setColleges(data);
      } catch (error) {
        console.error("Failed to fetch colleges:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, []);

  const wishlistedColleges = colleges.filter((c) =>
    wishlist.includes(c.id)
  );

  if (loading || wishlistLoading) {
    return (
      <main className="max-w-6xl mx-auto p-8">
        <h1 className="text-4xl font-bold mb-8">My Wishlist</h1>
        <p className="text-gray-600">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      <div className="max-w-6xl mx-auto p-8">
        <Link
          href="/dashboard"
          className="text-gray-400 hover:text-white mb-6 inline-block transition"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="text-4xl font-bold mb-2 text-white">
          My Wishlist
        </h1>

        <p className="text-gray-400 mb-8">
          You have{" "}
          <span className="font-semibold text-white">
            {wishlistedColleges.length}
          </span>{" "}
          college
          {wishlistedColleges.length !== 1 ? "s" : ""} saved
        </p>

        {wishlistedColleges.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-12 text-center">
            <p className="text-xl text-gray-300 mb-4">
              ❤️ Your wishlist is empty
            </p>

            <p className="text-gray-400 mb-6">
              Start exploring colleges and add them to your wishlist!
            </p>

            <Link
              href="/dashboard"
              className="inline-block bg-white hover:bg-gray-200 text-black px-6 py-2 rounded-lg font-semibold transition"
            >
              Browse Colleges
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistedColleges.map((college) => (
              <div
                key={college.id}
                className="border border-red-700 rounded-xl p-6 shadow-md hover:shadow-xl bg-gray-800 transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-3">
                  <Link
                    href={`/colleges/${college.id}`}
                    className="flex-1"
                  >
                    <h2 className="text-xl font-semibold text-white hover:text-gray-300">
                      {college.name}
                    </h2>
                  </Link>

                  <button
                    onClick={() => handleRemoveFromWishlist(college.id)}
                    className="ml-2 text-2xl hover:scale-125 transition-transform"
                    title="Remove from wishlist"
                  >
                    ❤️
                  </button>
                </div>

                <div className="space-y-2 mb-4 text-sm text-gray-400">
                  <p>📍 {college.location}</p>

                  <p>
                    💰 ₹
                    {college.fees.toLocaleString("en-IN")}
                  </p>

                  <p>
                    ⭐{" "}
                    <span className="font-semibold text-yellow-400">
                      {college.rating} / 5
                    </span>
                  </p>
                </div>

                <p className="text-gray-300 text-sm mb-4">
                  {college.overview}
                </p>

                <div className="flex gap-2">
                  <Link
                    href={`/colleges/${college.id}`}
                    className="flex-1 bg-white hover:bg-gray-200 text-black text-center py-2 rounded-lg font-semibold transition text-sm"
                  >
                    View Details
                  </Link>

                  <Link
                    href={`/compare?colleges=${college.id}`}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-center py-2 rounded-lg font-semibold transition text-sm"
                  >
                    Compare
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
