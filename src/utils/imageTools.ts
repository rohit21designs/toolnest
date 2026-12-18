import { applyPalette, GIFEncoder, quantize } from 'gifenc';

export type OutputImageFormat = 'auto' | 'image/jpeg' | 'image/webp' | 'image/png';

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const BROAD_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp',
]);

export const MAX_IMAGE_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

export interface LoadedImage {
  image: HTMLImageElement;
  width: number;
  height: number;
  objectUrl: string;
}

export interface ProcessedImageResult {
  blob: Blob;
  objectUrl: string;
  width: number;
  height: number;
  mimeType: string;
  extension: string;
}

export function validateImageFile(file: File): string | null {
  const normalizedType = file.type.toLowerCase();
  const hasValidExt = /\.(jpe?g|png|webp)$/i.test(file.name);

  if (!ALLOWED_IMAGE_MIME_TYPES.has(normalizedType) && !hasValidExt) {
    return 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WebP image.';
  }
  if (file.size === 0) {
    return 'This file appears to be empty. Please choose a valid image.';
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return 'File is larger than 50 MB. Please choose a smaller image for browser processing.';
  }
  return null;
}

export function validateBroadImageFile(file: File): string | null {
  const normalizedType = file.type.toLowerCase();
  const hasValidExt = /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name);

  if (!BROAD_IMAGE_MIME_TYPES.has(normalizedType) && !hasValidExt) {
    return 'Unsupported image format. Please upload a JPG, JPEG, PNG, WebP, GIF, or BMP image.';
  }
  if (file.size === 0) {
    return 'This file appears to be empty. Please choose a valid image.';
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return 'File is larger than 50 MB. Please choose a smaller image for browser processing.';
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function getExtensionFromMime(mimeType: string): string {
  switch (mimeType) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/webp':
      return 'webp';
    case 'image/png':
      return 'png';
    default:
      return 'jpg';
  }
}

export function resolveMimeType(
  sourceMime: string,
  requested: OutputImageFormat,
  preferLossyForCompression = false
): string {
  const normalizedSource = sourceMime === 'image/jpg' ? 'image/jpeg' : sourceMime;
  if (requested !== 'auto') {
    return requested;
  }
  if (preferLossyForCompression && normalizedSource === 'image/png') {
    // WebP preserves alpha transparency while supporting real quality slider compression
    return 'image/webp';
  }
  if (
    normalizedSource === 'image/jpeg' ||
    normalizedSource === 'image/webp' ||
    normalizedSource === 'image/png'
  ) {
    return normalizedSource;
  }
  return 'image/jpeg';
}

export function loadImageFromFile(file: File): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        image: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        objectUrl,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Unable to decode this image file. It may be corrupted or unsupported.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Browser failed to encode the processed image.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export async function compressImageInBrowser(
  loaded: LoadedImage,
  sourceMimeType: string,
  qualityPercent: number,
  outputFormat: OutputImageFormat
): Promise<ProcessedImageResult> {
  const targetMime = resolveMimeType(sourceMimeType, outputFormat, true);
  const canvas = document.createElement('canvas');
  canvas.width = loaded.width;
  canvas.height = loaded.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available in this browser.');
  }

  if (targetMime === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(loaded.image, 0, 0, canvas.width, canvas.height);

  const clampedQuality = Math.min(1, Math.max(0.05, qualityPercent / 100));
  const blob = await canvasToBlobAsync(
    canvas,
    targetMime,
    targetMime === 'image/png' ? undefined : clampedQuality
  );

  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
    mimeType: targetMime,
    extension: getExtensionFromMime(targetMime),
  };
}

export async function resizeImageInBrowser(
  loaded: LoadedImage,
  sourceMimeType: string,
  targetWidth: number,
  targetHeight: number,
  outputFormat: OutputImageFormat,
  qualityPercent = 92
): Promise<ProcessedImageResult> {
  const width = Math.max(1, Math.round(targetWidth));
  const height = Math.max(1, Math.round(targetHeight));
  const targetMime = resolveMimeType(sourceMimeType, outputFormat, false);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available in this browser.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (targetMime === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
  }

  ctx.drawImage(loaded.image, 0, 0, width, height);

  const clampedQuality = Math.min(1, Math.max(0.1, qualityPercent / 100));
  const blob = await canvasToBlobAsync(
    canvas,
    targetMime,
    targetMime === 'image/png' ? undefined : clampedQuality
  );

  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    width,
    height,
    mimeType: targetMime,
    extension: getExtensionFromMime(targetMime),
  };
}

export interface ConvertFormatOptions {
  targetMime: 'image/png' | 'image/jpeg' | 'image/webp';
  qualityPercent?: number;
  backgroundColor?: string;
}

export async function convertImageFormatInBrowser(
  loaded: LoadedImage,
  options: ConvertFormatOptions
): Promise<ProcessedImageResult> {
  const { targetMime, qualityPercent = 92, backgroundColor = '#FFFFFF' } = options;
  const canvas = document.createElement('canvas');
  canvas.width = loaded.width;
  canvas.height = loaded.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available in this browser.');
  }

  if (targetMime === 'image/jpeg') {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(loaded.image, 0, 0, canvas.width, canvas.height);

  const clampedQuality = Math.min(1, Math.max(0.05, qualityPercent / 100));
  const blob = await canvasToBlobAsync(
    canvas,
    targetMime,
    targetMime === 'image/png' ? undefined : clampedQuality
  );

  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
    mimeType: targetMime,
    extension: getExtensionFromMime(targetMime),
  };
}

export function stripFileExtension(filename: string): string {
  return filename.replace(/\.[^.]+$/, '') || 'image';
}

export async function convertImageToGifInBrowser(
  loaded: LoadedImage,
  options?: { maxColors?: number; backgroundColor?: string }
): Promise<ProcessedImageResult> {
  const maxColors = Math.min(256, Math.max(16, options?.maxColors ?? 256));
  const backgroundColor = options?.backgroundColor ?? '#FFFFFF';

  const canvas = document.createElement('canvas');
  canvas.width = loaded.width;
  canvas.height = loaded.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available in this browser.');
  }

  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(loaded.image, 0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const palette = quantize(imageData.data, maxColors);
  const index = applyPalette(imageData.data, palette);

  const gif = GIFEncoder();
  gif.writeFrame(index, canvas.width, canvas.height, { palette });
  gif.finish();

  const bytes = gif.bytes();
  const blob = new Blob([new Uint8Array(bytes)], { type: 'image/gif' });

  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
    mimeType: 'image/gif',
    extension: 'gif',
  };
}
