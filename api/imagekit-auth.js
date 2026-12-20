import crypto from 'crypto';

/**
 * Vercel Serverless Node Function (/api/imagekit-auth)
 * Generates signed upload credentials without exposing IMAGEKIT_PRIVATE_KEY.
 */
export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    return res.status(500).json({ error: 'IMAGEKIT_PRIVATE_KEY is not configured' });
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 1800; // 30 minutes
  const signature = crypto
    .createHmac('sha1', privateKey)
    .update(token + expire)
    .digest('hex');

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ token, expire, signature });
}

