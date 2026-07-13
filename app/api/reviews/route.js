import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../lib/db.js';
import { getUserFromSession } from '../../../lib/auth.js';

// Retrieve all reviews for moderation (Admin only)
export async function GET(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        product: {
          select: { name: true }
        }
      }
    });

    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error('[Reviews GET Error] Error retrieving reviews:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Create a new review (Authenticated Users)
export async function POST(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please log in to post a review.' }, { status: 401 });
    }

    const { productId, rating, text } = await request.json();

    if (!productId || rating === undefined || !text) {
      return NextResponse.json({ error: 'Product ID, rating, and review text are required' }, { status: 400 });
    }

    const parsedRating = parseInt(rating);
    if (parsedRating < 1 || parsedRating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5 stars' }, { status: 400 });
    }

    const newReview = await prisma.review.create({
      data: {
        productId,
        userName: user.name || 'Valued Customer',
        userEmail: user.email,
        rating: parsedRating,
        text: text.trim(),
        isApproved: false // Requires admin moderation
      }
    });

    return NextResponse.json({ 
      success: true, 
      review: newReview, 
      message: 'Review submitted. It will appear on the site once approved by the administrator.' 
    });
  } catch (error) {
    console.error('[Review POST Error] Failed to create review:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Approve/Reject a review (Admin only)
export async function PUT(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { id, isApproved } = await request.json();

    if (!id || isApproved === undefined) {
      return NextResponse.json({ error: 'Review ID and isApproved status are required' }, { status: 400 });
    }

    const updatedReview = await prisma.review.update({
      where: { id },
      data: { isApproved: !!isApproved }
    });

    return NextResponse.json({ success: true, review: updatedReview });
  } catch (error) {
    console.error('[Review PUT Error] Failed to update review approval:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Delete a review (Admin only)
export async function DELETE(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
    }

    await prisma.review.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    console.error('[Review DELETE Error] Failed to delete review:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
