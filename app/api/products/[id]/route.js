import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../../lib/db.js';
import { getUserFromSession } from '../../../../lib/auth.js';

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        reviews: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Filter reviews: general public only see approved reviews, admin can view all
    const currentUser = await getUserFromSession(cookies());
    const isAdmin = currentUser?.isAdmin || false;

    if (!isAdmin) {
      product.reviews = product.reviews.filter(review => review.isApproved);
    }

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('[Product Details GET Error] Error fetching product details:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const { categoryId, name, price, description, images, stockRemaining, size, weight, isFeatured } = await request.json();

    if (!categoryId || !name || price === undefined || !description || !images || images.length === 0) {
      return NextResponse.json({ error: 'All fields (category, name, price, description, images) are required' }, { status: 400 });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        categoryId,
        name: name.trim(),
        price: parseFloat(price),
        description: description.trim(),
        images,
        stockRemaining: parseInt(stockRemaining) || 0,
        size: size?.trim() || null,
        weight: weight?.trim() || null,
        isFeatured: !!isFeatured
      }
    });

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.error('[Product PUT Error] Error updating product:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    await prisma.product.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('[Product DELETE Error] Error deleting product:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
