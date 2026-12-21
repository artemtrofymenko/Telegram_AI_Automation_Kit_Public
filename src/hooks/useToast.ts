import { useEffect, useState } from 'react';

// Only the latest confirmation is relevant. Replacing it cancels the previous timer.
export function useToast() {
  const [notice, setNotice] = useState<{ message: string } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return {
    notice,
    success: (message: string) => setNotice({ message }),
    dismiss: () => setNotice(null),
  };
}
