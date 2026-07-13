import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../../lib/db.js';
import { getUserFromSession } from '../../../../lib/auth.js';

// List users with search (Admin only)
export async function GET(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    let whereClause = {};
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        addresses: true,
        _count: {
          select: { orders: true }
        }
      }
    });

    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.error('[Admin Users GET Error] Failed to retrieve user list:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Block or Unblock a User (Admin only)
export async function PUT(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { id, isBlocked } = await request.json();

    if (!id || isBlocked === undefined) {
      return NextResponse.json({ error: 'User ID and block status are required' }, { status: 400 });
    }

    // Safety guard: Admin cannot block the primary admin email
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@craftynari.com').trim().toLowerCase();
    const targetUser = await prisma.user.findUnique({ where: { id } });

    if (targetUser && targetUser.email.toLowerCase() === adminEmail) {
      return NextResponse.json({ error: 'Cannot modify block status of the primary administrator account' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isBlocked: !!isBlocked }
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('[Admin Users PUT Error] Failed to update user status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Delete user profile and addresses (Admin only)
export async function DELETE(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Safety guard: Admin cannot delete the primary admin account
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@craftynari.com').trim().toLowerCase();
    const targetUser = await prisma.user.findUnique({ where: { id } });

    if (targetUser && targetUser.email.toLowerCase() === adminEmail) {
      return NextResponse.json({ error: 'Cannot delete the primary administrator account' }, { status: 400 });
    }

    await prisma.user.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'User account and associated records deleted' });
  } catch (error) {
    console.error('[Admin Users DELETE Error] Failed to delete user account:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
