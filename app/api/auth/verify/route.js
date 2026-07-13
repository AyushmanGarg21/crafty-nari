import { NextResponse } from 'next/server';
import prisma from '../../../../lib/db.js';
import { signToken } from '../../../../lib/auth.js';

export async function POST(request) {
  try {
    const { email, code, password } = await request.json();

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and OTP code are required' }, { status: 400 });
    }

    // Standardize email
    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return NextResponse.json({ error: 'Invalid email address format' }, { status: 400 });
    }

    // 1. Admin Verification (Double-secured gate)
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@craftynari.com').trim().toLowerCase();
    const isAdminUser = trimmedEmail === adminEmail;

    if (isAdminUser) {
      const adminPassword = process.env.ADMIN_PASSWORD || 'Abcd@1234';
      if (!password || password !== adminPassword) {
        return NextResponse.json({ error: 'Invalid admin credentials' }, { status: 401 });
      }
    }

    // 2. Retrieve most recent OTP code from DB
    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        email: trimmedEmail,
        expiresAt: { gt: new Date() }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!otpRecord || otpRecord.code !== code.trim()) {
      return NextResponse.json({ error: 'Invalid or expired OTP code' }, { status: 400 });
    }

    // Clean up verified OTP codes to prevent replay
    await prisma.otpCode.deleteMany({
      where: { email: trimmedEmail }
    });

    // 3. Check block status
    const existingUser = await prisma.user.findUnique({
      where: { email: trimmedEmail }
    });

    if (existingUser && existingUser.isBlocked) {
      return NextResponse.json({ error: 'This user account has been blocked' }, { status: 403 });
    }

    // 4. Create or Upsert User
    const user = await prisma.user.upsert({
      where: { email: trimmedEmail },
      update: {
        isAdmin: isAdminUser
      },
      create: {
        email: trimmedEmail,
        isAdmin: isAdminUser,
        name: isAdminUser ? 'Crafty Nari Admin' : null
      }
    });

    // 5. Generate JWT token
    const token = signToken({ userId: user.id });

    // 6. Set HTTP-Only Cookie in Response
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin
      }
    });

    const cookieMaxAge = 60 * 60 * 24 * 7; // 7 days in seconds
    const isProd = process.env.NODE_ENV === 'production';

    response.cookies.set('session', token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'strict',
      maxAge: cookieMaxAge,
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('[Verify Route Error] Authentication failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
