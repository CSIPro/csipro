"use client";

import { RefObject, useEffect, useRef, useState } from "react";

// Whether an image failed to load, for showing a fallback in its place. Pass
// `onError` and `ref` to the image. An image that failed before React
// hydrated never fires onError, so the ref is checked once on mount too.
export const useImageFailed = (): {
  failed: boolean;
  onError: () => void;
  ref: RefObject<HTMLImageElement>;
} => {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return { failed, onError: () => setFailed(true), ref };
};
