'use client';

import React, { useId, useRef, useState } from 'react';
import { ImageIcon, Loader2Icon, Trash2Icon, UploadIcon } from 'lucide-react';
import { getUploadSignature } from '@/app/actions/admin/content';
import type { ImageValue } from '@/lib/content/types';
import { btn, input } from './ui';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif';

type CloudinaryResponse = { secure_url: string; public_id: string; width: number; height: number; error?: { message: string } };

/** Upload with progress (fetch has no upload progress, so XHR). */
function upload(url: string, body: FormData, onProgress: (pct: number) => void): Promise<CloudinaryResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as CloudinaryResponse;
        if (xhr.status >= 200 && xhr.status < 300) resolve(json);
        else reject(new Error(json.error?.message || `Upload failed (HTTP ${xhr.status}).`));
      } catch {
        reject(new Error('Upload failed.'));
      }
    };
    xhr.onerror = () => reject(new Error('Network error while uploading.'));
    xhr.send(body);
  });
}

export function ImageInput({
  value, onChange, folder, invalid
}: { value: ImageValue | null; onChange: (v: ImageValue | null) => void; folder: string; invalid?: boolean }) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function handleFile(file: File) {
    setError('');
    if (!ACCEPT.split(',').includes(file.type)) return setError('Use a JPG, PNG, WebP, AVIF or GIF image.');

    setProgress(0);
    try {
      const res = await getUploadSignature(folder);
      if (!res.ok) throw new Error(res.message);
      const sig = res.signature;
      if (file.size > sig.maxBytes) throw new Error(`Image is too large (max ${Math.round(sig.maxBytes / 1024 / 1024)} MB).`);

      const body = new FormData();
      body.append('file', file);
      body.append('api_key', sig.apiKey);
      body.append('timestamp', String(sig.timestamp));
      body.append('folder', sig.folder);
      body.append('allowed_formats', sig.allowedFormats);
      body.append('signature', sig.signature);

      const json = await upload(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, body, setProgress);
      onChange({ url: json.secure_url, publicId: json.public_id, width: json.width, height: json.height, alt: value?.alt ?? '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setProgress(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className={`rounded-xl border bg-slate-50/60 p-3 ${invalid ? 'border-red-400' : 'border-slate-200'}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative grid h-28 w-full shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white sm:w-40">
          {value ?
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary uploaded image
          <img src={value.url} alt={value.alt || ''} className="h-full w-full object-contain" /> :
          <ImageIcon className="h-8 w-8 text-slate-300" aria-hidden />}
          {progress !== null &&
          <div className="absolute inset-0 grid place-items-center bg-white/80 text-sm font-medium text-slate-700">
              <span className="inline-flex items-center gap-2"><Loader2Icon className="h-4 w-4 animate-spin" /> {progress}%</span>
            </div>
          }
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              id={id}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            <label htmlFor={id} className={`${btn.secondary} cursor-pointer ${progress !== null ? 'pointer-events-none opacity-60' : ''}`}>
              <UploadIcon className="h-4 w-4" /> {value ? 'Replace' : 'Upload image'}
            </label>
            {value &&
            <button type="button" onClick={() => onChange(null)} className={btn.danger}>
                <Trash2Icon className="h-4 w-4" /> Remove
              </button>
            }
          </div>
          {value &&
          <>
              <input
              type="text"
              value={value.alt ?? ''}
              maxLength={300}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
              placeholder="Alt text — describe the image for screen readers and SEO"
              aria-label="Alt text"
              className={input} />
              <p className="text-xs text-slate-500">{value.width} × {value.height}px</p>
            </>
          }
          {error && <p role="alert" className="text-xs font-medium text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
