import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search") || "";
    const sortBy = url.searchParams.get("sort") || "rating";
    const minRating = url.searchParams.get("minRating");
    const location = url.searchParams.get("location");

    const colleges = await prisma.college.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { location: { contains: search, mode: "insensitive" } },
                  { overview: { contains: search, mode: "insensitive" } },
                ],
              }
            : {},
          minRating ? { rating: { gte: parseFloat(minRating) } } : {},
          location ? { location: { equals: location, mode: "insensitive" } } : {},
        ],
      },
      orderBy:
        sortBy === "name"
          ? { name: "asc" }
          : sortBy === "fees"
            ? { fees: "asc" }
            : { rating: "desc" },
    });

    return NextResponse.json(colleges);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch colleges" },
      { status: 500 }
    );
  }
}