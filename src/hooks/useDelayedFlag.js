
import { useEffect, useState } from "react";

export function useDelayedFlag(isActive, delay = 200) {
  const [visible, setVisible] = useState({
    active: false,
    value: false,
  });

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setVisible({
        active: true,
        value: true,
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [isActive, delay]);

  // Immediately hide the indicator when loading stops.
  // A new loading period starts with the indicator hidden.
  return isActive && visible.active && visible.value;
}
