import { useEffect } from "react";

let locks = 0;
let originalOverflow = "";

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    const { style } = document.body;
    if (locks === 0) {
      originalOverflow = style.overflow;
      style.overflow = "hidden";
    }
    locks += 1;

    return () => {
      locks -= 1;
      if (locks === 0) style.overflow = originalOverflow;
    };
  }, [locked]);
}
