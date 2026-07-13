import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../lib/db.js';
import { getUserFromSession } from '../../../lib/auth.js';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lookupId = searchParams.get('lookupId');

    // 1. Anonymous Lookup by Order ID (for direct homepage tracking link)
    if (lookupId) {
      const order = await prisma.order.findUnique({
        where: { id: lookupId },
        include: {
          user: {
            select: { name: true, email: true }
          }
        }
      });

      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, order });
    }

    // Require session for list retrieval
    const currentUser = await getUserFromSession(cookies());
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    // 2. Admin: Get all orders with status filtering & user search
    if (currentUser.isAdmin) {
      const statusFilter = searchParams.get('status');
      const search = searchParams.get('search');
      const userFilterId = searchParams.get('userId');

      let whereClause = {};

      if (userFilterId) {
        whereClause.userId = userFilterId;
      }

      if (statusFilter && statusFilter !== 'All') {
        whereClause.status = statusFilter;
      }

      if (search) {
        whereClause.OR = [
          { id: { contains: search, mode: 'insensitive' } },
          {
            user: {
              OR: [
                { email: { contains: search, mode: 'insensitive' } },
                { name: { contains: search, mode: 'insensitive' } }
              ]
            }
          }
        ];
      }

      const orders = await prisma.order.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true }
          }
        }
      });

      return NextResponse.json({ success: true, orders });
    }

    // 3. Customer: Retrieve their own order list
    const orders = await prisma.order.findMany({
      where: { userId: currentUser.id },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, orders });

  } catch (error) {
    console.error('[Orders GET Error] Failed to retrieve orders:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { userId, items, totalPrice, status, adminNotes } = await request.json();

    if (!userId || !items || items.length === 0 || totalPrice === undefined || !status) {
      return NextResponse.json({ error: 'User ID, items list, total price, and status are required' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found in the database' }, { status: 404 });
    }

    const newOrder = await prisma.order.create({
      data: {
        userId,
        items,
        totalPrice: parseFloat(totalPrice),
        status,
        adminNotes: adminNotes?.trim() || null
      },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    return NextResponse.json({ success: true, order: newOrder });
  } catch (error) {
    console.error('[Orders POST Error] Failed to create manual order:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { id, status, adminNotes } = await request.json();

    if (!id || !status) {
      return NextResponse.json({ error: 'Order ID and status are required' }, { status: 400 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status,
        adminNotes: adminNotes?.trim() || null
      },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error('[Orders PUT Error] Failed to update order status:', error);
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
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    await prisma.order.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    console.error('[Orders DELETE Error] Failed to delete order:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

