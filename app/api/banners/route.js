import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../lib/db.js';
import { getUserFromSession } from '../../../lib/auth.js';

export async function GET() {
  try {
    const banners = await prisma.banner.findMany({
      orderBy: { order: 'asc' }
    });
    return NextResponse.json({ success: true, banners });
  } catch (error) {
    console.error('[Banners GET Error] Error retrieving banners:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { desktopImageUrl, mobileImageUrl, title, subtitle, linkUrl, order } = await request.json();

    if (!desktopImageUrl || !title) {
      return NextResponse.json({ error: 'Desktop banner image and title are required' }, { status: 400 });
    }

    const newBanner = await prisma.banner.create({
      data: {
        desktopImageUrl,
        mobileImageUrl,
        title,
        subtitle,
        linkUrl,
        order: Number(order) || 0
      }
    });

    return NextResponse.json({ success: true, banner: newBanner });
  } catch (error) {
    console.error('[Banners POST Error] Error creating banner:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { id, desktopImageUrl, mobileImageUrl, title, subtitle, linkUrl, order } = await request.json();

    if (!id || !desktopImageUrl || !title) {
      return NextResponse.json({ error: 'ID, desktop image, and title are required' }, { status: 400 });
    }

    const updatedBanner = await prisma.banner.update({
      where: { id },
      data: {
        desktopImageUrl,
        mobileImageUrl,
        title,
        subtitle,
        linkUrl,
        order: Number(order) || 0
      }
    });

    return NextResponse.json({ success: true, banner: updatedBanner });
  } catch (error) {
    console.error('[Banners PUT Error] Error updating banner:', error);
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
      return NextResponse.json({ error: 'Banner ID is required' }, { status: 400 });
    }

    await prisma.banner.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'Banner deleted successfully' });
  } catch (error) {
    console.error('[Banners DELETE Error] Error deleting banner:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
