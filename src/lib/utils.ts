import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

// ... imports

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

export function stripHtml(html: string) {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '');
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
