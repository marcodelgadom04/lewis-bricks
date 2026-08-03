import { api } from '@/services/api-client';

export type LocalImage = { uri: string; fileName?: string | null; mimeType?: string | null };

export const mediaService = {
  uploadImage: async (image: LocalImage) => {
    const form = new FormData();
    form.append('file', {
      uri: image.uri,
      name: image.fileName ?? `collection-${Date.now()}.jpg`,
      type: image.mimeType ?? 'image/jpeg',
    } as unknown as Blob);
    return api<{ id: string; url: string; mimeType: string; sizeBytes: number }>('/media/images', {
      method: 'POST',
      body: form,
    });
  },
};
