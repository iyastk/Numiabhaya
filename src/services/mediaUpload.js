import { getFirebase } from '@/lib/firebase';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25MB

export const MEDIA_FOLDERS = {
  products: '/noomi-abayas/products',
  banners: '/noomi-abayas/banners',
  reels: '/noomi-abayas/reels',
};

function getEnv(viteKey, nextKey) {
  if (typeof process !== 'undefined' && process.env && process.env[nextKey]) {
    return process.env[nextKey];
  }
  try {
    return import.meta.env?.[viteKey] || import.meta.env?.[nextKey] || '';
  } catch {
    return '';
  }
}

export function validateMediaFile(file) {
  if (!file) throw new Error('No file selected.');
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

  if (!isImage && !isVideo) {
    throw new Error(
      'Unsupported file type. Allowed: JPG, PNG, WebP (images) or MP4, WebM, MOV (videos).'
    );
  }
  if (isImage && file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image exceeds 5MB limit. Please compress or resize before uploading.');
  }
  if (isVideo && file.size > MAX_VIDEO_BYTES) {
    throw new Error('Video exceeds 25MB limit. Please trim or compress before uploading.');
  }
  return { isImage, isVideo };
}

/**
 * Appends ImageKit.io responsive transformation parameters or extracts
 * a frame-1 poster thumbnail for vertical 9:16 videos.
 */
export function getOptimizedMediaUrl(url, { width = 900, isVideo = false } = {}) {
  if (!url) return '';
  if (!url.includes('ik.imagekit.io')) return url;

  const cleanUrl = url.split('?')[0];
  if (isVideo) {
    return `${cleanUrl}/ik-thumbnail.jpg?tr=so-1,w-480`;
  }
  return `${cleanUrl}?tr=w-${width},f-auto,q-80`;
}

/**
 * Uploads an image or vertical video directly to ImageKit.io using signed
 * server credentials from /api/imagekit-auth with real-time XHR progress.
 */
export async function uploadToImageKit(
  file,
  { folderKey = 'products', onProgress } = {}
) {
  const { isVideo } = validateMediaFile(file);

  const publicKey = getEnv('VITE_IMAGEKIT_PUBLIC_KEY', 'NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY');
  const urlEndpoint = getEnv('VITE_IMAGEKIT_URL_ENDPOINT', 'NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT');

  if (!publicKey || !urlEndpoint) {
    throw new Error('ImageKit public key or URL endpoint is missing.');
  }

  const fb = await getFirebase();
  const idToken = await fb?.auth.currentUser?.getIdToken();
  const authRes = await fetch('/api/imagekit-auth', {
    headers: idToken ? { Authorization: `Bearer ${idToken}` } : {},
  });
  if (!authRes.ok) {
    throw new Error('Failed to obtain ImageKit upload signature.');
  }
  const { token, expire, signature } = await authRes.json();

  const folder = MEDIA_FOLDERS[folderKey] || folderKey || MEDIA_FOLDERS.products;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileName', file.name);
  formData.append('useUniqueFileName', 'true');
  formData.append('folder', folder);
  formData.append('publicKey', publicKey);
  formData.append('token', token);
  formData.append('expire', String(expire));
  formData.append('signature', signature);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://upload.imagekit.io/api/v1/files/upload');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          const rawUrl = data.url;
          resolve({
            url: isVideo ? rawUrl : getOptimizedMediaUrl(rawUrl, { width: 1080, isVideo: false }),
            posterUrl: isVideo
              ? getOptimizedMediaUrl(rawUrl, { isVideo: true })
              : getOptimizedMediaUrl(rawUrl, { width: 720, isVideo: false }),
            rawUrl,
            fileId: data.fileId,
            mediaType: isVideo ? 'video' : 'image',
            provider: 'imagekit',
          });
        } catch {
          reject(new Error('Invalid response from ImageKit.'));
        }
      } else {
        reject(new Error(`ImageKit upload failed (${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during ImageKit upload.'));
    xhr.send(formData);
  });
}

