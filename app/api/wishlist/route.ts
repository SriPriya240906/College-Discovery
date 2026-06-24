import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

// Helper function to validate JWT token and extract userId
async function validateAuthToken(req: NextRequest) {
  const token = req.cookies.get("token")?.value;

  if (!token) {
    return { error: "Not authenticated", status: 401 };
  }

  try {
    const decoded = jwt.verify(
      token,
      "college-secret"
    ) as {
      userId: string;
    };

    return { userId: decoded.userId };
  } catch (error) {
    return { error: "Invalid token", status: 401 };
  }
}

// GET /api/wishlist - Fetch user's saved colleges
export async function GET(req: NextRequest) {
  try {
    const authResult = await validateAuthToken(req);
    
    if ('error' in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    const savedColleges = await prisma.savedCollege.findMany({
      where: {
        userId: authResult.userId,
      },
      include: {
        college: {
          select: {
            id: true,
            name: true,
            location: true,
            fees: true,
            rating: true,
            overview: true,
          },
        },
      },
    });

    // Transform data to return college info directly
    const wishlist = savedColleges.map(saved => saved.college);

    return NextResponse.json(wishlist);
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return NextResponse.json(
      { error: "Failed to fetch wishlist" },
      { status: 500 }
    );
  }
}

// POST /api/wishlist - Add college to user's wishlist
export async function POST(req: NextRequest) {
  try {
    const authResult = await validateAuthToken(req);
    
    if ('error' in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    const body = await req.json();
    const { collegeId } = body;

    if (!collegeId) {
      return NextResponse.json(
        { error: "College ID is required" },
        { status: 400 }
      );
    }

    // Check if college exists
    const college = await prisma.college.findUnique({
      where: { id: collegeId },
    });

    if (!college) {
      return NextResponse.json(
        { error: "College not found" },
        { status: 404 }
      );
    }

    // Check if already in wishlist
    const existingSave = await prisma.savedCollege.findUnique({
      where: {
        userId_collegeId: {
          userId: authResult.userId,
          collegeId: collegeId,
        },
      },
    });

    if (existingSave) {
      return NextResponse.json(
        { error: "College already in wishlist" },
        { status: 409 }
      );
    }

    // Add to wishlist
    const savedCollege = await prisma.savedCollege.create({
      data: {
        userId: authResult.userId,
        collegeId: collegeId,
      },
      include: {
        college: {
          select: {
            id: true,
            name: true,
            location: true,
            fees: true,
            rating: true,
            overview: true,
          },
        },
      },
    });

    return NextResponse.json(savedCollege.college, { status: 201 });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return NextResponse.json(
      { error: "Failed to add to wishlist" },
      { status: 500 }
    );
  }
}

// DELETE /api/wishlist - Remove college from user's wishlist
export async function DELETE(req: NextRequest) {
  try {
    const authResult = await validateAuthToken(req);
    
    if ('error' in authResult) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status }
      );
    }

    const { searchParams } = new URL(req.url);
    const collegeId = searchParams.get('collegeId');

    if (!collegeId) {
      return NextResponse.json(
        { error: "College ID is required" },
        { status: 400 }
      );
    }

    // Check if in wishlist
    const existingSave = await prisma.savedCollege.findUnique({
      where: {
        userId_collegeId: {
          userId: authResult.userId,
          collegeId: collegeId,
        },
      },
    });

    if (!existingSave) {
      return NextResponse.json(
        { error: "College not in wishlist" },
        { status: 404 }
      );
    }

    // Remove from wishlist
    await prisma.savedCollege.delete({
      where: {
        userId_collegeId: {
          userId: authResult.userId,
          collegeId: collegeId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    return NextResponse.json(
      { error: "Failed to remove from wishlist" },
      { status: 500 }
    );
  }
}