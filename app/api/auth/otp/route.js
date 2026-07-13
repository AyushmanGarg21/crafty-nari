import { NextResponse } from 'next/server';
import prisma from '../../../../lib/db.js';
import { sendOtpEmail } from '../../../../lib/email.js';

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email address is required' }, { status: 400 });
    }

    // Validate email format
    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    // Check if the user exists and is blocked
    const existingUser = await prisma.user.findUnique({
      where: { email: trimmedEmail }
    });

    if (existingUser && existingUser.isBlocked) {
      return NextResponse.json({ error: 'This email address has been blocked by the administrator' }, { status: 403 });
    }

    // Generate a random 6-digit OTP code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity

    // Store in PostgreSQL database
    await prisma.otpCode.create({
      data: {
        email: trimmedEmail,
        code,
        expiresAt
      }
    });

    // Dispatch OTP Email
    await sendOtpEmail(trimmedEmail, code);

    // Verify if this is the admin email to toggle UI password input
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@craftynari.com').trim().toLowerCase();
    const isAdminUser = trimmedEmail === adminEmail;

    // Return verification info
    const isDev = process.env.NODE_ENV === 'development' || !process.env.RESEND_API_KEY;
    
    return NextResponse.json({
      success: true,
      message: 'Verification OTP sent to your email',
      isAdmin: isAdminUser,
      debugCode: isDev ? code : undefined
    });

  } catch (error) {
    console.error('[OTP Route Error] Failed to send OTP email:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
