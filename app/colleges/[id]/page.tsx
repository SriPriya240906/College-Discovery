import { notFound } from "next/navigation";
import Link from "next/link";

interface Course {
  id: string;
  name: string;
  duration: string;
}

interface Placement {
  id: string;
  averageCTC: number;
  highestCTC: number;
}

interface Review {
  id: string;
  rating: number;
  text: string;
}

interface College {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  overview: string;
  courses: Course[];
  placement: Placement | null;
  reviews: Review[];
}

async function getCollege(id: string): Promise<College> {
  try {
    const res = await fetch(
      `http://localhost:3000/api/colleges/${id}`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) {
      notFound();
    }

    return res.json();
  } catch (error) {
    console.error("Error fetching college:", error);
    notFound();
  }
}

export default async function CollegeDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const college = await getCollege(id);

  const avgRating = college.reviews.length > 0
    ? (college.reviews.reduce((sum, r) => sum + r.rating, 0) / college.reviews.length).toFixed(1)
    : college.rating;

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      <div className="max-w-5xl mx-auto p-8">
        <Link
          href="/"
          className="text-gray-400 hover:text-white mb-6 inline-block font-semibold transition"
        >
          ← Back to Home
        </Link>

        {/* Header Card */}
        <div className="bg-gray-800 rounded-2xl shadow-lg p-8 mb-8 border-l-8 border-white border border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">{college.name}</h1>

              <div className="flex flex-wrap gap-4 text-lg">
                <span className="flex items-center gap-2 bg-gray-900 px-4 py-2 rounded-lg border border-gray-700">
                  📍 {college.location}
                </span>
                <span className="flex items-center gap-2 bg-gray-900 px-4 py-2 rounded-lg border border-gray-700">
                  ⭐ {college.rating} / 5
                </span>
                <span className="flex items-center gap-2 bg-gray-900 px-4 py-2 rounded-lg border border-gray-700">
                  💰 ₹{college.fees.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Section */}
        <div className="bg-gray-800 rounded-xl shadow-md p-8 mb-8 border border-gray-700">
          <h2 className="text-2xl font-bold mb-4 text-white">📖 About This College</h2>
          <p className="text-gray-300 text-lg leading-relaxed">{college.overview}</p>
        </div>

        {/* Placement Stats */}
        {college.placement && (
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-md p-8 mb-8 border-l-8 border-green-500 border border-gray-700">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white">
              💼 Placement Statistics
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-lg p-6 shadow-sm border border-gray-700">
                <p className="text-gray-400 text-sm font-semibold mb-2">Average CTC</p>
                <p className="text-4xl font-bold text-green-400">
                  ₹{college.placement.averageCTC.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="bg-gray-900 rounded-lg p-6 shadow-sm border border-gray-700">
                <p className="text-gray-400 text-sm font-semibold mb-2">Highest CTC</p>
                <p className="text-4xl font-bold text-green-300">
                  ₹{college.placement.highestCTC.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Courses */}
        {college.courses.length > 0 && (
          <div className="bg-gray-800 rounded-xl shadow-md p-8 mb-8 border border-gray-700">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white">
              📚 {college.courses.length} Courses Offered
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {college.courses.map((course) => (
                <div
                  key={course.id}
                  className="border-l-4 border-white rounded-lg p-4 bg-gray-900 hover:bg-gray-850 transition border border-gray-700"
                >
                  <p className="font-semibold text-lg text-white">{course.name}</p>
                  <p className="text-gray-400 text-sm">Duration: {course.duration}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        {college.reviews.length > 0 && (
          <div className="bg-gray-800 rounded-xl shadow-md p-8 mb-8 border border-gray-700">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white">
              ✍️ {college.reviews.length} Student Reviews
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {college.reviews.map((review) => (
                <div
                  key={review.id}
                  className="border-l-4 border-yellow-400 rounded-lg p-5 bg-gray-900 hover:shadow-md transition border border-gray-700"
                >
                  <div className="flex items-center mb-3">
                    <span className="text-xl">
                      {"⭐".repeat(review.rating)}
                    </span>
                    <span className="ml-2 font-semibold text-gray-300">
                      {review.rating} / 5
                    </span>
                  </div>
                  <p className="text-gray-300">{review.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <Link
            href="/"
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-center py-3 rounded-lg font-semibold transition text-white"
          >
            ← Browse More Colleges
          </Link>
          <Link
            href={`/compare?colleges=${college.id}`}
            className="flex-1 bg-white hover:bg-gray-200 text-center py-3 rounded-lg font-semibold transition text-black"
          >
            📊 Compare Colleges
          </Link>
        </div>
      </div>
    </main>
  );
}
