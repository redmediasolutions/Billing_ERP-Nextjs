/**
 * Shared Tailwind classes for form controls that are not shadcn
 * components (native <select>). Height, arrow and font size come from
 * the select rule in app/globals.css.
 */
export const nativeSelectClass =
  "w-full min-w-0 border border-input bg-transparent text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 dark:bg-input/30";
