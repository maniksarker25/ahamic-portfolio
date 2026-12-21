import 'server-only';
import { createHash } from 'node:crypto';
import { cloudinaryEnv } from './env';

/**
 * Minimal Cloudinary integration over its REST API (no SDK needed):
 *  - signUpload(): parameters for a *signed* direct upload from the browser, so the
 *    file never passes through our server (Server Actions cap bodies at 1 MB) and
 *    nobody can upload to our account without a fresh signature from a signed-in admin.
 *  - destroy(): delete an asset when it is replaced or its document is deleted.
 */

export const ALLOWED_FORMATS = 'jpg,jpeg,png,webp,avif,gif';
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Cloudinary request signature: SHA-1 of the sorted params followed by the API secret (their default scheme). */
function sign(params: Record<string, string | number>, apiSecret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return createHash('sha1').update(toSign + apiSecret).digest('hex');
}

export type UploadSignature = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  allowedFormats: string;
  signature: string;
  maxBytes: number;
};

export function signUpload(subfolder: string): UploadSignature | null {
  const env = cloudinaryEnv();
  if (!env) return null;
  const timestamp = Math.round(Date.now() / 1000);
  const folder = `${env.folder}/${subfolder}`;
  const params = { allowed_formats: ALLOWED_FORMATS, folder, timestamp };
  return {
    cloudName: env.cloudName,
    apiKey: env.apiKey,
    timestamp,
    folder,
    allowedFormats: ALLOWED_FORMATS,
    signature: sign(params, env.apiSecret),
    maxBytes: MAX_UPLOAD_BYTES
  };
}

/** Deletes assets. Best effort: a failure is logged, never thrown (the content change already succeeded). */
export async function destroy(publicIds: Iterable<string>) {
  const env = cloudinaryEnv();
  if (!env) return;
  await Promise.all([...publicIds].map(async (publicId) => {
    // Only touch assets inside our folder.
    if (!publicId.startsWith(`${env.folder}/`)) return;
    const timestamp = Math.round(Date.now() / 1000);
    const signature = sign({ public_id: publicId, timestamp }, env.apiSecret);
    const body = new URLSearchParams({
      public_id: publicId,
      timestamp: String(timestamp),
      api_key: env.apiKey,
      signature
    });
    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${env.cloudName}/image/destroy`, { method: 'POST', body });
      if (!res.ok) console.error(`[cloudinary] destroy ${publicId} → HTTP ${res.status}`);
    } catch (err) {
      console.error(`[cloudinary] destroy ${publicId} failed`, err);
    }
  }));
}
