import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebase';
import { uploadToImageKit, validateMediaFile } from '@/src/services/mediaUpload';

export async function uploadMediaFile(
  file,
  { folderKey = 'products', onProgress } = {}
) {
  validateMediaFile(file);
  const isVideo = file.type.startsWith('video/');

  // 1. ImageKit.io Pipeline (with XHR progress + responsive URL transformations)
  const ikPublicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
  const ikUrlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

  if (ikPublicKey && ikUrlEndpoint) {
    return uploadToImageKit(file, { folderKey, onProgress });
  }

  // 2. Cloudinary Unsigned Upload Adapter
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (cloudName && uploadPreset) {
    const resourceType = isVideo ? 'video' : 'image';
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', `noomi-abayas/${folderKey}`);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      { method: 'POST', body: formData }
    );
    if (!res.ok) throw new Error('Cloudinary upload failed');
    const data = await res.json();
    const optimizedUrl = data.secure_url.replace(
      '/upload/',
      isVideo ? '/upload/f_auto,q_auto:good/' : '/upload/f_auto,q_auto/'
    );
    onProgress?.(100);
    return {
      url: optimizedUrl,
      posterUrl: optimizedUrl,
      mediaType: isVideo ? 'video' : 'image',
      provider: 'cloudinary',
    };
  }

  // 3. Firebase Storage Fallback
  if (isFirebaseConfigured && storage) {
    const storageRef = ref(storage, `noomi-abayas/${folderKey}/${Date.now()}-${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    onProgress?.(100);
    return {
      url,
      posterUrl: url,
      mediaType: isVideo ? 'video' : 'image',
      provider: 'firebase',
    };
  }

  // 4. Zero-Config Local Demo Mode
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      onProgress?.(100);
      resolve({
        url: String(reader.result),
        posterUrl: String(reader.result),
        mediaType: isVideo ? 'video' : 'image',
        provider: 'local-demo',
      });
    };
    reader.onerror = () => reject(new Error('Failed to read local file'));
    reader.readAsDataURL(file);
  });
}
