import type { Biodata } from '../lib/biodata.ts';

/** Public, user-approved portrait for gallery previews only. */
export function withGalleryPhoto(data: Biodata): Biodata {
  return { ...data, photo: { src: '/samples/gallery-portrait.jpg', position: '50% 35%' } };
}
