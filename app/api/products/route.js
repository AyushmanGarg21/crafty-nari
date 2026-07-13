import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../lib/db.js';
import { getUserFromSession } from '../../../lib/auth.js';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const q = searchParams.get('q');
    const isFeatured = searchParams.get('isFeatured');
    const sort = searchParams.get('sort');

    // Build database search queries
    let whereClause = {};

    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    if (isFeatured === 'true') {
      whereClause.isFeatured = true;
    }

    if (q) {
      whereClause.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } }
      ];
    }

    let orderByClause = { createdAt: 'desc' }; // Default is newest first

    if (sort === 'price_asc') {
      orderByClause = { price: 'asc' };
    } else if (sort === 'price_desc') {
      orderByClause = { price: 'desc' };
    } else if (sort === 'newest') {
      orderByClause = { createdAt: 'desc' };
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      orderBy: orderByClause,
      include: {
        category: {
          select: { name: true }
        },
        reviews: {
          where: { isApproved: true },
          select: { rating: true }
        }
      }
    });

    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('[Products GET Error] Error retrieving products:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { categoryId, name, price, description, images, stockRemaining, size, weight, isFeatured } = await request.json();

    if (!categoryId || !name || price === undefined || !description || !images || images.length === 0) {
      return NextResponse.json({ error: 'Category, name, price, description, and at least one image are required' }, { status: 400 });
    }

    const newProduct = await prisma.product.create({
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

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    console.error('[Products POST Error] Error creating product:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
