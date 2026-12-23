import crypto from 'crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const deny = (error, status) => NextResponse.json({ error }, { status });

/** Verifies the caller's Firebase ID token and admin role. */
async function isAdmin(request) {
  const idToken = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!idToken) return false;
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      cache: 'no-store',
    }
  );
  if (!res.ok) return false;
  const account = (await res.json()).users?.[0];
  if (!account) return false;
  const admins = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || 'admin@noomiabayas.com')
    .split(',')
    .map((s) => s.trim().toLowerCase());
  let claims = {};
  try {
    claims = JSON.parse(account.customAttributes || '{}');
  } catch {
    // No custom claims
  }
  return claims.admin === true || admins.includes((account.email || '').toLowerCase());
}

export async function GET(request) {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) return deny('IMAGEKIT_PRIVATE_KEY is not configured', 500);
  if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
    return deny('Firebase Auth must be configured to sign uploads', 503);
  }
  if (!(await isAdmin(request))) return deny('Admin sign-in required', 401);

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 1800; // 30 mins
  const signature = crypto
    .createHmac('sha1', privateKey)
    .update(token + expire)
    .digest('hex');

  return NextResponse.json({ token, expire, signature });
}
