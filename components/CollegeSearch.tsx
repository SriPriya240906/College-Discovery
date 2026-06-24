"use client";

import { useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";

interface College {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  overview: string;
}

export default function CollegeSearch({
  colleges,
}: {
  colleges: College[];
}) {
  const [query, setQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [minRating, setMinRating] = useState<number | "">("");
  const [maxFees, setMaxFees] = useState<number | "">("");
  const [sortBy, setSortBy] = useState("rating");

  const {
    isWishlisted,
    addToWishlist,
    removeFromWishlist,
  } = useWishlist();

  const handleWishlistToggle = async (collegeId: string, isCurrentlyWishlisted: boolean) => {
    try {
      if (isCurrentlyWishlisted) {
        await removeFromWishlist(collegeId);
      } else {
        await addToWishlist(collegeId);
      }
    } catch (error) {
      // Error handling is done in the context, just log here
      console.error('Wishlist operation failed:', error);
      // Could show a toast notification here if needed
    }
  };

  const locations = Array.from(
    new Set(colleges.map((c) => c.location))
  ).sort();

  const filtered = colleges
    .filter((college) => {
      const matchesQuery =
        college.name
          .toLowerCase()
          .includes(query.toLowerCase()) ||
        college.location
          .toLowerCase()
          .includes(query.toLowerCase()) ||
        college.overview
          .toLowerCase()
          .includes(query.toLowerCase());

      const matchesLocation =
        !selectedLocation ||
        college.location === selectedLocation;

      const matchesRating =
        minRating === "" ||
        college.rating >= minRating;

      const matchesFees =
        maxFees === "" ||
        college.fees <= maxFees;

      return (
        matchesQuery &&
        matchesLocation &&
        matchesRating &&
        matchesFees
      );
    })
    .sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }

      if (sortBy === "fees") {
        return a.fees - b.fees;
      }

      return b.rating - a.rating;
    });

  return (
    <div>
      {/* Search & Filters */}
      <div className="mb-8 space-y-4">
        <input
          type="text"
          placeholder="Search colleges by name or location..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="border border-gray-700 bg-gray-900 p-3 rounded-lg w-full text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <select
            value={selectedLocation}
            onChange={(e) =>
              setSelectedLocation(e.target.value)
            }
            className="border border-gray-700 bg-gray-900 p-3 rounded-lg text-white"
          >
            <option value="">All Locations</option>

            {locations.map((location) => (
              <option
                key={location}
                value={location}
              >
                {location}
              </option>
            ))}
          </select>

          <select
            value={minRating}
            onChange={(e) =>
              setMinRating(
                e.target.value === ""
                  ? ""
                  : parseFloat(e.target.value)
              )
            }
            className="border border-gray-700 bg-gray-900 p-3 rounded-lg text-white"
          >
            <option value="">All Ratings</option>
            <option value="3">3+ Stars</option>
            <option value="3.5">3.5+ Stars</option>
            <option value="4">4+ Stars</option>
            <option value="4.5">4.5+ Stars</option>
          </select>

          <select
            value={maxFees}
            onChange={(e) =>
              setMaxFees(
                e.target.value === ""
                  ? ""
                  : parseInt(e.target.value)
              )
            }
            className="border border-gray-700 bg-gray-900 p-3 rounded-lg text-white"
          >
            <option value="">Max Fees</option>
            <option value={500000}>
              Up to ₹5 Lakhs
            </option>
            <option value={1000000}>
              Up to ₹10 Lakhs
            </option>
            <option value={2000000}>
              Up to ₹20 Lakhs
            </option>
            <option value={5000000}>
              Up to ₹50 Lakhs
            </option>
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value)
            }
            className="border border-gray-700 bg-gray-900 p-3 rounded-lg text-white"
          >
            <option value="rating">
              Sort by Rating
            </option>
            <option value="fees">
              Sort by Fees
            </option>
            <option value="name">
              Sort by Name
            </option>
          </select>
        </div>
      </div>

      {/* Count */}
      <div className="mb-4 text-gray-400">
        Found{" "}
        <span className="font-semibold text-white">
          {filtered.length}
        </span>{" "}
        college
        {filtered.length !== 1 ? "s" : ""}
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((college) => {
          const wishlisted = isWishlisted(college.id);

          return (
            <div
              key={college.id}
              className="border border-gray-700 rounded-xl p-6 shadow-md hover:shadow-xl hover:border-white transition-all duration-300 bg-gray-800 flex flex-col"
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
                  onClick={() => handleWishlistToggle(college.id, wishlisted)}
                  className="ml-2 text-2xl hover:scale-125 transition-transform"
                >
                  {wishlisted ? "❤️" : "🤍"}
                </button>
              </div>

              <div className="space-y-2 mb-4 text-sm text-gray-400 flex-1">
                <p>
                  📍 {college.location}
                </p>

                <p>
                  💰 ₹
                  {college.fees.toLocaleString(
                    "en-IN"
                  )}
                </p>

                <p>
                  ⭐{" "}
                  <span className="text-yellow-400 font-semibold">
                    {college.rating} / 5
                  </span>
                </p>
              </div>

              <p className="text-gray-300 text-sm mb-4">
                {college.overview}
              </p>

              <Link href={`/colleges/${college.id}`}>
                <div className="pt-4 border-t border-gray-700">
                  <span className="text-gray-300 font-semibold text-sm hover:text-white transition">
                    View Details →
                  </span>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {/* No Results */}
      {filtered.length === 0 && (
        <div className="text-center py-12">
          <p className="text-xl text-gray-400">
            No colleges found matching your criteria.
          </p>

          <button
            onClick={() => {
              setQuery("");
              setSelectedLocation("");
              setMinRating("");
              setMaxFees("");
              setSortBy("rating");
            }}
            className="mt-4 bg-white hover:bg-gray-200 text-black px-6 py-2 rounded-lg font-semibold"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}