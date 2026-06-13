// ============================================================
// cn.ts — Class Name Utility
// ============================================================
// This is a small helper function that combines CSS class names.
//
// Why do we need it?
// Sometimes we want to conditionally add classes, like:
//   className={isActive ? "bg-blue text-white" : "bg-gray text-black"}
//
// cn() lets us write this more cleanly:
//   className={cn("base-class", isActive && "active-class")}
//
// It also merges conflicting Tailwind classes intelligently.
// ============================================================

// Import clsx — it combines class names conditionally.
import { clsx, type ClassValue } from "clsx";

// Import tailwindMerge — it resolves Tailwind class conflicts.
// Example: "p-4 p-2" becomes "p-2" (the last one wins)
import { twMerge } from "tailwind-merge";

// Define the cn function.
// It accepts any number of class values (strings, arrays, objects, etc.)
export function cn(...inputs: ClassValue[]) {
  // Step 1: clsx() filters out falsy values and joins classes.
  // Step 2: twMerge() resolves Tailwind conflicts.
  return twMerge(clsx(inputs));
}
