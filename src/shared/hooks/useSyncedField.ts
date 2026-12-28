import { useCallback, useEffect, useRef, useState } from "react";

export interface SyncedField {
  value: string;
  set: (value: string) => void;
  submit: () => void;
  reset: () => void;
  dirty: boolean;
}

export function useSyncedField(saved: string): SyncedField {
  const [value, setValue] = useState(saved);
  const clean = useRef(saved);

  useEffect(() => {
    const previous = clean.current;
    clean.current = saved;
    setValue((current) => (current === previous ? saved : current));
  }, [saved]);

  const submit = useCallback(() => {
    clean.current = value;
  }, [value]);

  const reset = useCallback(() => {
    clean.current = saved;
    setValue(saved);
  }, [saved]);

  return { value, set: setValue, submit, reset, dirty: value !== saved };
}
