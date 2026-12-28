import { useEffect } from "react";

/**
 * Set `document.title` for the active view and restore the previous title on unmount.
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    if (!title) return undefined;
    const previousTitle = document.title;
    document.title = title;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}
