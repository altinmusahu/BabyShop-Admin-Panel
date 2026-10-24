import { useEffect, useState } from 'react';

/**
 * A temporary `blob:` address to preview a file picked in a form (an image before upload). It is
 * revoked when the file changes and when the component unmounts, so previews do not leak memory.
 */
export function useObjectUrl(file: Blob | null): string | null {
  const [entry, setEntry] = useState<{ file: Blob; url: string } | null>(null);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    // The URL is a browser resource tied to this file: created and revoked with it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEntry({ file, url });
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // An entry for a previous file is never shown (its URL is already revoked).
  return entry?.file === file ? entry.url : null;
}
