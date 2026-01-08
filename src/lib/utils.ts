import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

// ... imports

export function stripHtml(html: string) {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '');
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
