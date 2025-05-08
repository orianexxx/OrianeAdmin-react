import { ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatDate(date: string): string {
  return date.replace('T', ' ').replace('Z', ' ').split('.')[0] || `Invalid date: ${date}`;
}

export function normalizeUrl(baseUrl: string, endsWithSlash = true): string {
  if (baseUrl.startsWith('/') && baseUrl.length > 1) {
    baseUrl = baseUrl.substring(1);
  }
  let normalizedUrl = baseUrl.replace(/([^:]\/)\/+/g, '$1');
  if (endsWithSlash && !normalizedUrl.endsWith('/')) {
    normalizedUrl += '/';
  }
  return normalizedUrl;
}

export function concatUrl(url: string, endpoint: string, encrypted = true): string {
  const cleanUrl = url.replace(/^(https?:\/\/)?/i, '').replace(/\/+$/, '');
  const cleanEndpoint = endpoint.replace(/^\/+/, '');
  const protocol = encrypted ? 'https://' : 'http://';
  return `${protocol}${cleanUrl}/${cleanEndpoint}`;
}

export const isUrl = (candidate: string | null): boolean => {
  const retVal =
    /(https:\/\/www\.|http:\/\/www\.|https:\/\/|http:\/\/)?[a-zA-Z]{2,}(\.[a-zA-Z]{2,})(\.[a-zA-Z]{2,})?\/[a-zA-Z0-9]{2,}|((https:\/\/www\.|http:\/\/www\.|https:\/\/|http:\/\/)?[a-zA-Z]{2,}(\.[a-zA-Z]{2,})(\.[a-zA-Z]{2,})?)|(https:\/\/www\.|http:\/\/www\.|https:\/\/|http:\/\/)?[a-zA-Z0-9]{2,}\.[a-zA-Z0-9]{2,}\.[a-zA-Z0-9]{2,}(\.[a-zA-Z0-9]{2,})?/.test(
      candidate ?? 'invalid',
    );
  return retVal;
};

export function genHash(n: number) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < n; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function genGUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function formatFileName(file: File): string {
  const getFileNameWithoutExtension = (fileName: string) => {
    return fileName.replace(/\.[^/.]+$/, '');
  };
  const getFormattedTimestamp = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}_${month}_${day}_${hours}-${minutes}`;
  };
  return encodeURIComponent(`${getFileNameWithoutExtension(file.name)}-${getFormattedTimestamp()}`);
}

export function sum(values: number[]): number {
  return values.reduce((sum, val) => sum + val, 0);
}

export function avg(values: number[]): number {
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

export function median(values: number[]): number {
  values.sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  return values.length % 2 !== 0 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
}

export function variance(values: number[]): number {
  const mean = avg(values);
  return values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
}

export function stdev(values: number[]): number {
  return Math.sqrt(variance(values));
}

export function compareTwoStringArrays(arr1: string[], arr2: string[]): boolean {
  if (arr1.length !== arr2.length) return false;
  const sortedArr1 = [...arr1].sort();
  const sortedArr2 = [...arr2].sort();
  return sortedArr1.every((value, index) => value === sortedArr2[index]);
}

export function genRandomImage(): string {
  return `https://picsum.photos/800/800?random=${Math.random()}`;
}

export function getOppositeColor(hex: string): string {
  hex = hex.replace(/^#/, '');
  let r = parseInt(hex.substring(0, 2), 16);
  let g = parseInt(hex.substring(2, 4), 16);
  let b = parseInt(hex.substring(4, 6), 16);
  r = 255 - r;
  g = 255 - g;
  b = 255 - b;
  const invertedHex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  return invertedHex;
}

export function genRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getMean(arr: number[], decimals = 0): number {
  if (arr.length === 0) return 0;
  const sum = arr.reduce((acc, val) => acc + val, 0);
  const mean = sum / arr.length;
  return Number(mean.toFixed(decimals));
}

export function hexToRgb(hex: string) {
  const bigint = parseInt(hex.replace('#', ''), 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return [r / 255, g / 255, b / 255];
}

export function ensureAbsoluteUrl(url: string): string {
  try {
    new URL(url);
    return url;
  } catch {
    return `${window.location.origin}/${url.replace(/^\/+/, '')}`;
  }
}

export async function catchError<T>(promise: Promise<T>): Promise<[undefined, T] | [Error]> {
  return promise
    .then((data) => {
      return [undefined, data] as [undefined, T];
    })
    .catch((error) => {
      return [error];
    });
}

export function genRandomHexColor(): string {
  const randomColor = Math.floor(Math.random() * 16777215).toString(16);
  return `#${randomColor.padStart(6, '0')}`;
}

export function getContrastColor(hex: string): string {
  const sanitizedHex = hex.replace('#', '');
  const r = parseInt(sanitizedHex.substring(0, 2), 16);
  const g = parseInt(sanitizedHex.substring(2, 4), 16);
  const b = parseInt(sanitizedHex.substring(4, 6), 16);
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 186 ? '#000000' : '#FFFFFF';
}

export function scrollWindowToTop(smooth = true) {
  window.scrollTo({
    top: 0,
    behavior: smooth ? 'smooth' : 'auto',
  });
}

export function scrollHtmlELementToTop(element: HTMLElement, smooth = true) {
  if (element) {
    element.scrollTo({
      top: 0,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }
}

export function findNaturalTextBreak(text: string, targetLength: number): number {
  const regex = /[.!?]/g;
  let match;
  let breakPoint = targetLength;
  while ((match = regex.exec(text)) !== null) {
    if (match.index >= targetLength) {
      breakPoint = match.index + 1;
      break;
    }
  }
  return breakPoint;
}

export function normalizePercentage(value: number, total = 1, decimals = 2): number {
  const exp = total / 100;
  return Math.round((value / exp) * 10 ** decimals) / 10 ** decimals;
}

export function formatSecsToStrTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const pad = (num: number) => num.toString().padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
}

export function formatStrTimeToSecs(time: string): number {
  const [hours, minutes, seconds] = time.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

export function calculateReadingTimeInSecs(text: string, wordsPerMinute: number = 200): number {
  const wordCount = text.trim().split(/\s+/).length;
  const readingTimeInMinutes = wordCount / wordsPerMinute;
  return Math.ceil(readingTimeInMinutes * 60);

}export const getTailwindColor = (color: string): string => {
  const tailwindColors: Record<string, string> = {
    // Green shades
    'green-100': '#dcfce7',
    'green-200': '#d9f99d',
    'green-300': '#86efac',
    'green-400': '#4ade80',
    'green-500': '#22c55e',
    'green-600': '#16a34a',
    'green-700': '#15803d',
    'green-800': '#166534',
    'green-900': '#14532d',
    // Yellow shades
    'yellow-100': '#fef3c7',
    'yellow-200': '#fde68a',
    'yellow-300': '#fde047',
    'yellow-400': '#facc15',
    'yellow-500': '#eab308',
    'yellow-600': '#ca8a04',
    'yellow-700': '#a16207',
    'yellow-800': '#854d0e',
    'yellow-900': '#713e13',
    // Red shades
    'red-100': '#fecaca',
    'red-200': '#fca5a5',
    'red-300': '#f87171',
    'red-400': '#ef4444',
    'red-500': '#dc2626',
    'red-700': '#b91c1c',
    'red-800': '#921212',
    'red-900': '#7f1212',
    // Blue shades
    'blue-100': '#dbeafe',
    'blue-200': '#bfdbfe',
    'blue-300': '#93c5fd',
    'blue-400': '#60a5fa',
    'blue-500': '#3b82f6',
    'blue-600': '#2563eb',
    'blue-700': '#1d4ed8',
    'blue-800': '#1e40af',
    'blue-900': '#1e3a8a',
    // Purple shades
    'purple-100': '#e9d5ff',
    'purple-200': '#d8b4fe',
    'purple-300': '#c4b5fd',
    'purple-400': '#a855f7',
    'purple-500': '#8b5cf6',
    'purple-600': '#7c3aed',
    'purple-700': '#6d28d9',
    'purple-800': '#5b21b6',
    'purple-900': '#4c1d95',
    // Orange shades
    'orange-100': '#ffedd5',
    'orange-200': '#fed7aa',
    'orange-300': '#fdba74',
    'orange-400': '#fb923c',
    'orange-500': '#f97316',
    'orange-600': '#ea580c',
    'orange-700': '#c2410c',
    'orange-800': '#9a3412',
    'orange-900': '#7c2d12',
    // Pink shades
    'pink-100': '#f9a8d4',
    'pink-200': '#f472b6',
    'pink-300': '#f9a8d4',
    'pink-400': '#f472b6',
    'pink-500': '#ec4899',
    'pink-600': '#d946ef',
    'pink-700': '#c026d3',
    'pink-800': '#a21caf',
    'pink-900': '#86198f',
    // Gray shades
    'gray-100': '#f3f4f6',
    'gray-200': '#e5e7eb',
    'gray-300': '#d1d5db',
    'gray-400': '#9ca3af',
    'gray-500': '#6b7280',
    'gray-600': '#4b5563',
    'gray-700': '#374151',
    'gray-800': '#1f2937',
    'gray-900': '#111827',
    // Brown shades
    'brown-100': '#f5b14c',
    'brown-200': '#f5b14c',
    'brown-300': '#f5b14c',
    'brown-400': '#c2410c',
    'brown-500': '#92400e',
    'brown-600': '#7a3e1a',
    'brown-700': '#653213',
    'brown-800': '#562a12',
    'brown-900': '#45210e',
    // Lime shades
    'lime-100': '#f7fee7',
    'lime-200': '#ecfccb',
    'lime-300': '#d9f99d',
    'lime-400': '#a3e635',
    'lime-500': '#84cc16',
    'lime-600': '#65a30d',
    'lime-700': '#4d7c0f',
    'lime-800': '#3f6212',
    'lime-900': '#365314',
    // Teal shades
    'teal-100': '#cffafe',
    'teal-200': '#a5f3fc',
    'teal-300': '#67e8f9',
    'teal-400': '#22d3ee',
    'teal-500': '#06b6d4',
    'teal-600': '#0e9eb7',
    'teal-700': '#15809f',
    'teal-800': '#166584',
    'teal-900': '#145369',
    // Violet shades
    'violet-100': '#e9d5ff',
    'violet-200': '#d8b4fe',
    'violet-300': '#c4b5fd',
    'violet-400': '#a855f7',
    'violet-500': '#8b5cf6',
    'violet-600': '#7c3aed',
    'violet-700': '#6d28d9',
    'violet-800': '#5b21b6',
    'violet-900': '#4c1d95',
    // Indigo shades
    'indigo-100': '#e0e7ff',
    'indigo-200': '#c7d2fe',
    'indigo-300': '#a855f7',
    'indigo-400': '#818cf8',
    'indigo-500': '#6366f1',
    'indigo-600': '#4f46e5',
    'indigo-700': '#4338ca',
    'indigo-800': '#3730a3',
    'indigo-900': '#312e81',
    // Emerald shades
    'emerald-100': '#dcfce7',
    'emerald-200': '#bbf7d0',
    'emerald-300': '#86efac',
    'emerald-400': '#4ade80',
    'emerald-500': '#22c55e',
    'emerald-600': '#16a34a',
    'emerald-700': '#15803d',
    'emerald-800': '#166534',
    'emerald-900': '#14532d',
    // Fuchsia shades
    'fuchsia-100': '#f9a8d4',
    'fuchsia-200': '#f472b6',
    'fuchsia-300': '#f9a8d4',
    'fuchsia-400': '#f472b6',
    'fuchsia-500': '#ec4899',
    'fuchsia-600': '#d946ef',
    'fuchsia-700': '#c026d3',
    'fuchsia-800': '#a21caf',
    'fuchsia-900': '#86198f',
    // Rose shades
    'rose-100': '#fda4af',
    'rose-200': '#fda4af',
    'rose-300': '#fda4af',
    'rose-400': '#f43f5e',
    'rose-500': '#e11d48',
    'rose-600': '#be123c',
    'rose-700': '#9f1239',
    'rose-800': '#881337',
    'rose-900': '#450a18',
    // Sky shades
    'sky-100': '#e0e7ff',
    'sky-200': '#c7d2fe',
    'sky-300': '#93c5fd',
    'sky-400': '#60a5fa',
    'sky-500': '#3b82f6',
    'sky-600': '#2563eb',
    'sky-700': '#1d4ed8',
    'sky-800': '#1e40af',
    'sky-900': '#1e3a8a',
    // Mint shades
    'mint-100': '#e0f2fe',
    'mint-200': '#c7f1e5',
    'mint-300': '#99f6e4',
    'mint-400': '#5eead4',
    'mint-500': '#2dd4bf',
    'mint-600': '#14b8a6',
    'mint-700': '#0d9488',
    'mint-800': '#0f766e',
    'mint-900': '#0f5e55',
  };
  return tailwindColors[color] || color;
};
