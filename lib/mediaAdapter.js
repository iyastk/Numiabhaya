import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebase';

export async function uploadMediaFile(file, folder = 'noomi-abayas') {
  if (!file) throw new Error('No file provided');

  const isVideo = file.type.startsWith('video/');

  // 1. ImageKit.io Adapter (Free Tier: 20GB bandwidth/mo + auto WebP/AVIF & MP4)
  const ikPublicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
  const ikUrlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

  if (ikPublicKey && ikUrlEndpoint) {
    const authRes = await fetch('/api/imagekit-auth');
    if (!authRes.ok) throw new Error('ImageKit auth endpoint failed');
    const { token, expire, signature } = await authRes.json();

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', `${Date.now()}-${file.name}`);
    formData.append('publicKey', ikPublicKey);
    formData.append('signature', signature);
    formData.append('expire', String(expire));
    formData.append('token', token);
    formData.append('folder', `/${folder}`);

    const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      body: formData,
    });
    if (!uploadRes.ok) throw new Error('ImageKit upload failed');
    const data = await uploadRes.json();

    const optimizedUrl = isVideo
      ? data.url
      : `${data.url}?tr=f-auto,q-auto`;

    return {
      url: optimizedUrl,
      mediaType: isVideo ? 'video' : 'image',
      provider: 'imagekit',
    };
  }

  // 2. Cloudinary Unsigned Upload Adapter
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (cloudName && uploadPreset) {
    const resourceType = isVideo ? 'video' : 'image';
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', folder);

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
    return {
      url: optimizedUrl,
      mediaType: isVideo ? 'video' : 'image',
      provider: 'cloudinary',
    };
  }

  if (isFirebaseConfigured && storage) {
    const storageRef = ref(storage, `${folder}/${Date.now()}-${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return {
      url,
      mediaType: isVideo ? 'video' : 'image',
      provider: 'firebase',
    };
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        url: String(reader.result),
        mediaType: isVideo ? 'video' : 'image',
        provider: 'local-demo',
      });
    reader.onerror = () => reject(new Error('Failed to read local file'));
    reader.readAsDataURL(file);
  });
}

