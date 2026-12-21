/**
 * Environment access. Each group is validated when it is first used, so a missing
 * optional service (Cloudinary, Resend) only disables that feature instead of
 * crashing the whole site, while a missing database or JWT secret fails loudly.
 */

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`[env] ${name} is not set. See .env.example.`);
  return value;
}

export function mongoEnv() {
  return {
    uri: required('MONGODB_URI'),
    dbName: process.env.MONGODB_DB?.trim() || 'ahamic'
  };
}

let secretKey: Uint8Array | null = null;

/** HMAC key for signing admin session tokens. Must be long and random. */
export function jwtSecret(): Uint8Array {
  if (secretKey) return secretKey;
  const secret = required('JWT_SECRET');
  if (secret.length < 32) throw new Error('[env] JWT_SECRET must be at least 32 characters. Generate one with: openssl rand -base64 48');
  secretKey = new TextEncoder().encode(secret);
  return secretKey;
}

export type CloudinaryEnv = { cloudName: string; apiKey: string; apiSecret: string; folder: string };

/** Null when Cloudinary is not configured (image uploads are then disabled in the admin). */
export function cloudinaryEnv(): CloudinaryEnv | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret, folder: process.env.CLOUDINARY_FOLDER?.trim() || 'ahamic' };
}

export const isProduction = process.env.NODE_ENV === 'production';
