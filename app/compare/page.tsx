"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface College {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  overview: string;
}

export default function ComparePage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [selected, setSelected] = useState<[string | null, string | null]>([null, null]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const res = await fetch("/api/colleges");
        if (!res.ok) throw new Error("Failed to fetch colleges");
        const data = await res.json();
        setColleges(data);

        const params = new URLSearchParams(window.location.search);
        const initialCollege = params.get("colleges");
        if (initialCollege) {
          setSelected([initialCollege, null]);
        }
      } catch (err) {
        setError("Failed to load colleges");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, []);

  const [college1, college2] = [
    colleges.find((c) => c.id === selected[0]),
    colleges.find((c) => c.id === selected[1]),
  ];

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="max-w-7xl mx-auto p-8">
          <div className="text-center py-12">
            <p className="text-xl text-gray-400">Loading colleges...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="max-w-7xl mx-auto p-8">
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded">
            <p>{error}</p>
          </div>
          <Link href="/" className="text-gray-400 hover:text-white mt-4 inline-block transition">
            ← Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      <div className="max-w-7xl mx-auto p-8">
        <Link
          href="/"
          className="text-gray-400 hover:text-white mb-6 inline-block font-semibold transition"
        >
          ← Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-8 text-white">📊 Compare Colleges</h1>

        <div className="grid md:grid-cols-2 gap-6 mb-12 bg-gray-800 rounded-xl p-8 border border-gray-700">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white">Select First College</label>
            <select
              value={selected[0] || ""}
              onChange={(e) => setSelected([e.target.value || null, selected[1]])}
              className="w-full border border-gray-700 bg-gray-900 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-white"
            >
              <option value="">Choose a college...</option>
              {colleges.map((college) => (
                <option key={college.id} value={college.id}>
                  {college.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-white">Select Second College</label>
            <select
              value={selected[1] || ""}
              onChange={(e) => setSelected([selected[0], e.target.value || null])}
              className="w-full border border-gray-700 bg-gray-900 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-white"
            >
              <option value="">Choose a college...</option>
              {colleges.map((college) => (
                <option key={college.id} value={college.id}>
                  {college.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {college1 && college2 ? (
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <div className="bg-gray-800 rounded-2xl shadow-xl p-8 border-t-8 border-white hover:shadow-2xl transition-all border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-3xl font-bold text-white">{college1.name}</h2>
                <span className="text-4xl">🎓</span>
              </div>

              <div className="space-y-4 mb-8">
                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-sm text-gray-400">Location</p>
                  <p className="text-xl font-semibold text-white">{college1.location}</p>
                </div>

                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-sm text-gray-400">Annual Fees</p>
                  <p className="text-2xl font-bold text-green-400">₹{college1.fees.toLocaleString("en-IN")}</p>
                </div>

                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-sm text-gray-400">Rating</p>
                  <p className="text-2xl font-bold text-yellow-400">⭐ {college1.rating} / 5</p>
                </div>

                <div className="bg-gray-900 p-4 rounded-lg border-l-4 border-white border border-gray-700">
                  <p className="text-sm text-gray-400 mb-2">About</p>
                  <p className="text-gray-300 line-clamp-4">{college1.overview}</p>
                </div>
              </div>

              <Link
                href={`/colleges/${college1.id}`}
                className="w-full block bg-white hover:bg-gray-200 text-black text-center py-3 rounded-lg font-semibold transition mb-2"
              >
                View Full Details
              </Link>
              <Link
                href="/"
                className="w-full block bg-gray-700 hover:bg-gray-600 text-white text-center py-2 rounded-lg font-semibold transition"
              >
                Browse All Colleges
              </Link>
            </div>

            <div className="bg-gray-800 rounded-2xl shadow-xl p-8 border-t-8 border-green-500 hover:shadow-2xl transition-all border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-3xl font-bold text-white">{college2.name}</h2>
                <span className="text-4xl">🎓</span>
              </div>

              <div className="space-y-4 mb-8">
                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-sm text-gray-400">Location</p>
                  <p className="text-xl font-semibold text-white">{college2.location}</p>
                </div>

                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-sm text-gray-400">Annual Fees</p>
                  <p className="text-2xl font-bold text-green-400">₹{college2.fees.toLocaleString("en-IN")}</p>
                </div>

                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                  <p className="text-sm text-gray-400">Rating</p>
                  <p className="text-2xl font-bold text-yellow-400">⭐ {college2.rating} / 5</p>
                </div>

                <div className="bg-gray-900 p-4 rounded-lg border-l-4 border-green-500 border border-gray-700">
                  <p className="text-sm text-gray-400 mb-2">About</p>
                  <p className="text-gray-300 line-clamp-4">{college2.overview}</p>
                </div>
              </div>

              <Link
                href={`/colleges/${college2.id}`}
                className="w-full block bg-white hover:bg-gray-200 text-black text-center py-3 rounded-lg font-semibold transition mb-2"
              >
                View Full Details
              </Link>
              <Link
                href="/"
                className="w-full block bg-gray-700 hover:bg-gray-600 text-white text-center py-2 rounded-lg font-semibold transition"
              >
                Browse All Colleges
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center mb-12">
            <p className="text-lg text-gray-400">Select two colleges from the dropdowns above to start comparing.</p>
          </div>
        )}

        {college1 && college2 && (
          <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
            <h3 className="text-3xl font-bold mb-6 flex items-center gap-2 text-white">📊 Head-to-Head Comparison</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-900 to-black text-white">
                    <th className="border border-gray-700 p-4 text-left font-bold">Attribute</th>
                    <th className="border border-gray-700 p-4 text-left font-bold">{college1.name}</th>
                    <th className="border border-gray-700 p-4 text-left font-bold">{college2.name}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="hover:bg-gray-700">
                    <td className="border border-gray-700 p-4 font-semibold bg-gray-900 text-white">Location</td>
                    <td className="border border-gray-700 p-4 text-gray-300">{college1.location}</td>
                    <td className="border border-gray-700 p-4 text-gray-300">{college2.location}</td>
                  </tr>
                  <tr className="hover:bg-gray-700 bg-gray-900">
                    <td className="border border-gray-700 p-4 font-semibold text-white">Annual Fees</td>
                    <td className={`border border-gray-700 p-4 font-semibold ${college1.fees < college2.fees ? "text-green-400" : "text-gray-300"}`}>
                      ₹{college1.fees.toLocaleString("en-IN")}
                    </td>
                    <td className={`border border-gray-700 p-4 font-semibold ${college2.fees < college1.fees ? "text-green-400" : "text-gray-300"}`}>
                      ₹{college2.fees.toLocaleString("en-IN")}
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-700">
                    <td className="border border-gray-700 p-4 font-semibold bg-gray-900 text-white">College Rating</td>
                    <td className={`border border-gray-700 p-4 font-bold text-lg ${college1.rating >= college2.rating ? "text-green-400" : "text-gray-300"}`}>
                      ⭐ {college1.rating} / 5
                    </td>
                    <td className={`border border-gray-700 p-4 font-bold text-lg ${college2.rating >= college1.rating ? "text-green-400" : "text-gray-300"}`}>
                      ⭐ {college2.rating} / 5
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-8 p-6 bg-gradient-to-r from-yellow-900 to-gray-900 rounded-lg border-2 border-yellow-700">
              <p className="text-center text-gray-300 mb-2">🏆 Better Value:</p>
              <p className="text-center font-bold text-lg">
                {college1.fees <= college2.fees ? (
                  <span className="text-yellow-400">{college1.name}</span>
                ) : (
                  <span className="text-yellow-400">{college2.name}</span>
                )}
                {" "} <span className="text-gray-400">(Lower Fees)</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
