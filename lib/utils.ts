import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string) {
  try {
    if (!dateString || dateString === "0001-01-01T00:00:00") return "N/A";
    return format(new Date(dateString), 'MMM dd, yyyy');
  } catch {
    return dateString;
  }
}
