import { useEffect, useState } from 'react';

// Works like useState, but the value is also kept on the phone.
export function useSaved(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is full or blocked: the app still works until it closes.
    }
  }, [key, value]);
  return [value, setValue];
}
