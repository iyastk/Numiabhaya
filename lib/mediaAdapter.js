import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebase';

export async function uploadMediaFile(file, folder = 'noomi-abayas') {
  if (!file) throw new Error('No file provided');

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const isVideo = file.type.startsWith('video/');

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

