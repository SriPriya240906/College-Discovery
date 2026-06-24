interface College {
  id: string;
  fees: number;
  rating: number;
}

export function CollegeStats({ colleges }: { colleges: College[] }) {
  if (colleges.length === 0) return null;

  const avgRating = (
    colleges.reduce((sum, c) => sum + c.rating, 0) / colleges.length
  ).toFixed(1);

  const avgFees = Math.round(
    colleges.reduce((sum, c) => sum + c.fees, 0) / colleges.length
  );

  const highestRating = Math.max(...colleges.map((c) => c.rating));

  return (
    <div className="grid md:grid-cols-3 gap-6 mb-12">
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 border border-gray-700 hover:border-white transition">
        <p className="text-gray-400 text-sm font-semibold mb-2">Total Colleges</p>
        <p className="text-4xl font-bold text-white">{colleges.length}</p>
      </div>

      <div className="bg-gradient-to-br from-yellow-900 to-gray-900 rounded-lg p-6 border border-yellow-700 hover:border-yellow-500 transition">
        <p className="text-gray-400 text-sm font-semibold mb-2">Average Rating</p>
        <p className="text-4xl font-bold text-yellow-400">⭐ {avgRating}</p>
      </div>

      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 border border-gray-700 hover:border-white transition">
        <p className="text-gray-400 text-sm font-semibold mb-2">Avg Annual Fees</p>
        <p className="text-2xl font-bold text-green-400">
          ₹{(avgFees / 100000).toFixed(1)}L
        </p>
      </div>
    </div>
  );
}
