import { useEffect, useState } from "react";

/** Returns seconds remaining until targetMs, ticking every second. */
export function useCountdown(targetMs) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return Math.max(0, Math.round((targetMs - now) / 1000));
}
