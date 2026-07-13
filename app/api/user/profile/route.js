import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../../lib/db.js';
import { getUserFromSession } from '../../../../lib/auth.js';

export async function GET(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    // Fetch user details along with their addresses and historical orders
    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        addresses: {
          orderBy: { createdAt: 'desc' }
        },
        orders: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    return NextResponse.json({ success: true, user: fullUser });
  } catch (error) {
    console.error('[Profile GET Error] Error retrieving profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    const body = await request.json();
    const { action, name, address, addressId } = body;

    // 1. Update Profile Name Details
    if (action === 'updateProfile') {
      if (typeof name !== 'string' || name.trim().length === 0) {
        return NextResponse.json({ error: 'Name must be a valid string' }, { status: 400 });
      }

      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { name: name.trim() }
      });

      return NextResponse.json({ success: true, user: updatedUser });
    }

    // 2. Address Book Operations (CRUD)
    if (action === 'addAddress') {
      const { tag, street, city, state, postalCode, isDefault } = address || {};
      
      if (!tag || !street || !city || !state || !postalCode) {
        return NextResponse.json({ error: 'All address fields are required' }, { status: 400 });
      }

      if (!/^\d{6}$/.test(postalCode)) {
        return NextResponse.json({ error: 'Please enter a valid 6-digit Indian PIN code' }, { status: 400 });
      }

      // If setting as default, clear other default addresses for this user
      if (isDefault) {
        await prisma.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false }
        });
      }

      const newAddress = await prisma.address.create({
        data: {
          userId: user.id,
          tag: tag.trim(),
          street: street.trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
          isDefault: !!isDefault
        }
      });

      return NextResponse.json({ success: true, address: newAddress });
    }

    if (action === 'editAddress') {
      if (!addressId) {
        return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
      }

      const { tag, street, city, state, postalCode, isDefault } = address || {};
      if (!tag || !street || !city || !state || !postalCode) {
        return NextResponse.json({ error: 'All address fields are required' }, { status: 400 });
      }

      if (!/^\d{6}$/.test(postalCode)) {
        return NextResponse.json({ error: 'Please enter a valid 6-digit Indian PIN code' }, { status: 400 });
      }

      // Check security/ownership of address
      const targetAddress = await prisma.address.findFirst({
        where: { id: addressId, userId: user.id }
      });

      if (!targetAddress) {
        return NextResponse.json({ error: 'Address not found or unauthorized' }, { status: 404 });
      }

      if (isDefault) {
        await prisma.address.updateMany({
          where: { userId: user.id },
          data: { isDefault: false }
        });
      }

      const updatedAddress = await prisma.address.update({
        where: { id: addressId },
        data: {
          tag: tag.trim(),
          street: street.trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
          isDefault: !!isDefault
        }
      });

      return NextResponse.json({ success: true, address: updatedAddress });
    }

    if (action === 'deleteAddress') {
      if (!addressId) {
        return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
      }

      // Check security/ownership of address
      const targetAddress = await prisma.address.findFirst({
        where: { id: addressId, userId: user.id }
      });

      if (!targetAddress) {
        return NextResponse.json({ error: 'Address not found or unauthorized' }, { status: 404 });
      }

      await prisma.address.delete({
        where: { id: addressId }
      });

      return NextResponse.json({ success: true, message: 'Address deleted successfully' });
    }

    if (action === 'setDefaultAddress') {
      if (!addressId) {
        return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
      }

      const targetAddress = await prisma.address.findFirst({
        where: { id: addressId, userId: user.id }
      });

      if (!targetAddress) {
        return NextResponse.json({ error: 'Address not found or unauthorized' }, { status: 404 });
      }

      await prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false }
      });

      await prisma.address.update({
        where: { id: addressId },
        data: { isDefault: true }
      });

      return NextResponse.json({ success: true, message: 'Default address updated successfully' });
    }

    return NextResponse.json({ error: 'Invalid action parameter' }, { status: 400 });

  } catch (error) {
    console.error('[Profile POST Error] Error updating profile/address:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
