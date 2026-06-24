import CollegeSearch from "@/components/CollegeSearch";
import { CollegeStats } from "@/components/CollegeStats";
import { FeaturedColleges } from "@/components/FeaturedColleges";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function getColleges() {
  try {
    const res = await fetch(
      "http://localhost:3000/api/colleges?sort=rating",
      {
        cache: "no-store",
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch colleges");
    }

    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return null;
    }

    const decoded = jwt.verify(
      token,
      "college-secret"
    ) as {
      userId: string;
    };

    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    return user;
  } catch (error) {
    console.error("Authentication error:", error);
    return null;
  }
}

export default async function DashboardPage() {
  // Check authentication and get user data
  const user = await getCurrentUser();
  
  if (!user) {
    redirect("/login");
  }

  const colleges = await getColleges();

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      <div className="px-8 py-4 border-b border-gray-700">
        <h1 className="text-2xl font-bold">
          🎓 College Discovery Dashboard
        </h1>
      </div>

      <div className="max-w-6xl mx-auto p-8">
        <h1 className="text-5xl font-bold mb-3">
          College Dashboard
        </h1>

        <p className="text-gray-400 mb-8">
          Search, compare and save your favourite colleges.
        </p>

        {colleges.length === 0 ? (
          <div className="bg-gray-800 p-8 rounded-xl">
            No colleges found.
          </div>
        ) : (
          <>
            <CollegeStats colleges={colleges} />

            <div className="mt-8">
              <FeaturedColleges colleges={colleges} />
            </div>

            <div className="mt-8 bg-gray-800 p-6 rounded-xl border border-gray-700">
              <h2 className="text-3xl font-bold mb-6">
                🔍 Search Colleges
              </h2>

              <CollegeSearch colleges={colleges} />
            </div>
          </>
        )}
      </div>
    </main>
  );
}