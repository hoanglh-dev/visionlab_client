/**
 * Nén + resize ảnh ngay trên trình duyệt trước khi upload thẳng lên R2.
 * Giúp giảm dung lượng (thường 5-10 lần) mà không cần server xử lý.
 */
export async function optimizeImage(
  file: File,
  maxSize = 1600,
  quality = 0.85
): Promise<File> {
  if (typeof document === 'undefined') return file;
  if (!file.type.startsWith('image/')) return file;
  // GIF (động) và SVG không xử lý qua canvas.
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file;

  try {
    const bitmap = await createImageBitmap(file);
    const largestSide = Math.max(bitmap.width, bitmap.height);
    const scale = Math.min(1, maxSize / largestSide);

    // Ảnh đã nhỏ và nhẹ thì giữ nguyên.
    if (scale === 1 && file.size <= 300 * 1024) {
      return file;
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', quality)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const newName = file.name.replace(/\.[^.]+$/, '') + '.webp';
    return new File([blob], newName, { type: 'image/webp' });
  } catch {
    return file;
  }
}
