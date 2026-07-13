import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../lib/db.js';
import { getUserFromSession } from '../../../lib/auth.js';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' }
    });
    return NextResponse.json({ success: true, categories });
  } catch (error) {
    console.error('[Categories GET Error] Error retrieving categories:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { name, description, imageUrl, bannerUrl } = await request.json();

    if (!name || !imageUrl) {
      return NextResponse.json({ error: 'Category name and thumbnail image are required' }, { status: 400 });
    }

    const existing = await prisma.category.findUnique({
      where: { name: name.trim() }
    });
    if (existing) {
      return NextResponse.json({ error: 'A category with this name already exists' }, { status: 400 });
    }

    const newCategory = await prisma.category.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        imageUrl: imageUrl.trim(),
        bannerUrl: bannerUrl?.trim() || null
      }
    });

    return NextResponse.json({ success: true, category: newCategory });
  } catch (error) {
    console.error('[Categories POST Error] Error creating category:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { id, name, description, imageUrl, bannerUrl } = await request.json();

    if (!id || !name || !imageUrl) {
      return NextResponse.json({ error: 'ID, name, and thumbnail image are required' }, { status: 400 });
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        imageUrl: imageUrl.trim(),
        bannerUrl: bannerUrl?.trim() || null
      }
    });

    return NextResponse.json({ success: true, category: updatedCategory });
  } catch (error) {
    console.error('[Categories PUT Error] Error updating category:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });
    }

    await prisma.category.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('[Categories DELETE Error] Error deleting category:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
