import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  
  // Clear the session cookie by setting its maxAge to 0
  response.cookies.set('session', '', {
    httpOnly: true,
    maxAge: 0,
    path: '/'
  });
  
  return response;
}
