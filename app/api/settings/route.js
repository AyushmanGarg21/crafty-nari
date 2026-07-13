import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '../../../lib/db.js';
import { getUserFromSession } from '../../../lib/auth.js';

// Retrieve global site settings (social handles, whatsapp number)
export async function GET() {
  try {
    let settings = await prisma.settings.findUnique({
      where: { id: 'global_settings' }
    });

    if (!settings) {
      // Initialize with default settings if not seeded yet
      settings = await prisma.settings.create({
        data: {
          id: 'global_settings',
          whatsappPhone: '+919876543210',
          supportEmail: 'support@craftynari.com',
          contactPhone: '+919876543210',
          instagramUrl: 'https://www.instagram.com/crafty_nari_/',
          facebookUrl: '',
          shopAddress: 'Crafty Nari Studio, India'
        }
      });
    }

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error('[Settings GET Error] Failed to retrieve settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Modify brand settings (Admin only)
export async function POST(request) {
  try {
    const user = await getUserFromSession(cookies());
    if (!user || !user.isAdmin) {
      return NextResponse.json({ error: 'Forbidden. Admin privileges required.' }, { status: 403 });
    }

    const { whatsappPhone, supportEmail, contactPhone, instagramUrl, facebookUrl, shopAddress } = await request.json();

    if (!whatsappPhone || !supportEmail || !contactPhone || !instagramUrl) {
      return NextResponse.json({ error: 'WhatsApp phone, support email, contact phone, and Instagram URL are required' }, { status: 400 });
    }

    const updatedSettings = await prisma.settings.upsert({
      where: { id: 'global_settings' },
      update: {
        whatsappPhone: whatsappPhone.trim(),
        supportEmail: supportEmail.trim(),
        contactPhone: contactPhone.trim(),
        instagramUrl: instagramUrl.trim(),
        facebookUrl: facebookUrl?.trim() || null,
        shopAddress: shopAddress?.trim() || null
      },
      create: {
        id: 'global_settings',
        whatsappPhone: whatsappPhone.trim(),
        supportEmail: supportEmail.trim(),
        contactPhone: contactPhone.trim(),
        instagramUrl: instagramUrl.trim(),
        facebookUrl: facebookUrl?.trim() || null,
        shopAddress: shopAddress?.trim() || null
      }
    });

    return NextResponse.json({ success: true, settings: updatedSettings });
  } catch (error) {
    console.error('[Settings POST Error] Failed to update settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
