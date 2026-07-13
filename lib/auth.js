import jwt from 'jsonwebtoken';
import prisma from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'crafty_nari_fallback_secret_2026';

/**
 * Signs a JWT with the user details.
 * @param {object} payload - The token payload containing userId.
 * @returns {string} Signed JWT.
 */
export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Verifies a JWT.
 * @param {string} token - The raw JWT string.
 * @returns {object|null} The verified payload or null.
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Validates a user session from Next.js cookies.
 * Checks database block status.
 * @param {any} cookiesObj - Next.js cookies() object.
 * @returns {Promise<object|null>} The user record or null if invalid/blocked.
 */
export async function getUserFromSession(cookiesObj) {
  const cookieStore = typeof cookiesObj.get === 'function' ? cookiesObj : await cookiesObj;
  const sessionToken = cookieStore.get('session');
  if (!sessionToken) return null;

  const decoded = verifyToken(sessionToken.value);
  if (!decoded || !decoded.userId) return null;

  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        addresses: true
      }
    });

    if (!user || user.isBlocked) {
      return null;
    }

    return user;
  } catch (error) {
    console.error('[Session Auth Error] Failed to retrieve user:', error);
    return null;
  }
}
