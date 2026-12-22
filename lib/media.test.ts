import { describe, expect, it } from 'vitest';
import {
  getEmbedInfo,
  getGoogleDriveEmbedUrl,
  getYoutubeVideoId,
  isGoogleDriveUrl,
  isUsableImageUrl,
  isYoutubeUrl,
} from './media';

describe('YouTube links', () => {
  it('recognises both URL shapes', () => {
    expect(isYoutubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(true);
    expect(isYoutubeUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(true);
    expect(isYoutubeUrl('https://example.com/video')).toBe(false);
  });

  it('extracts an 11 character video id', () => {
    expect(getYoutubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(getYoutubeVideoId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(getYoutubeVideoId('https://youtu.be/too-short')).toBeNull();
  });
});

describe('Google Drive links', () => {
  it('turns a file link into a preview embed', () => {
    const url = 'https://drive.google.com/file/d/abc123/view?usp=sharing';
    expect(isGoogleDriveUrl(url)).toBe(true);
    expect(getGoogleDriveEmbedUrl(url)).toBe('https://drive.google.com/file/d/abc123/preview');
  });
});

describe('getEmbedInfo', () => {
  it('classifies YouTube, Drive and unsupported links', () => {
    expect(getEmbedInfo('https://youtu.be/dQw4w9WgXcQ')?.kind).toBe('youtube');
    expect(getEmbedInfo('https://drive.google.com/file/d/abc123/view')?.ratio).toBe('doc');
    expect(getEmbedInfo('https://example.com/file.pdf')).toBeNull();
    expect(getEmbedInfo(null)).toBeNull();
  });
});

describe('isUsableImageUrl', () => {
  it('requires an http(s) URL with a real path', () => {
    expect(isUsableImageUrl('https://media.visionlab.ai.vn/news/photo.webp')).toBe(true);
    expect(isUsableImageUrl('https://media.visionlab.ai.vn/')).toBe(false);
    expect(isUsableImageUrl('ftp://media.visionlab.ai.vn/photo.webp')).toBe(false);
    expect(isUsableImageUrl('not a url')).toBe(false);
    expect(isUsableImageUrl(undefined)).toBe(false);
  });
});
