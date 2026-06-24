import Link from "next/link";

export default function ProfilePage() {
  const user = {
    name: "Student",
    email: "student@example.com",
  };

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">
            👤 My Profile
          </h1>

          <Link
            href="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-8">
          <div className="space-y-6">
            <div>
              <h2 className="text-gray-400 mb-1">
                Full Name
              </h2>

              <p className="text-xl font-semibold">
                {user.name}
              </p>
            </div>

            <div>
              <h2 className="text-gray-400 mb-1">
                Email Address
              </h2>

              <p className="text-xl font-semibold">
                {user.email}
              </p>
            </div>

            <div>
              <h2 className="text-gray-400 mb-1">
                Account Status
              </h2>

              <p className="text-green-400 font-semibold">
                Active
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}