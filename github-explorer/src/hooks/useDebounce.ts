import { useEffect, useState } from "react";

/**
 * Returns a value that lags `value` by `delay` ms.
 * Each new `value` resets the timer, so we only commit
 * the *latest* value once the user pauses typing.
 *
 * TODO (you): implement this.
 *
 * Hints:
 *  - Use useState to hold the "debounced" value (init from `value`).
 *  - Use useEffect that runs whenever `value` or `delay` changes.
 *  - Inside the effect: setTimeout(..., delay) to update state.
 *  - Return a cleanup function from the effect that clears that timeout.
 *  - Return the debounced state value at the end.
 *
 * Why the cleanup matters:
 *  React reruns the effect on every change to `value`. The cleanup
 *  cancels the *previous* pending timeout — that's literally how
 *  "wait until typing stops" works. Without it you'd just delay every
 *  keystroke by `delay` ms instead of debouncing.
 */

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeOut = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(timeOut);
    };
  }, [value, delay]);

  // YOUR CODE HERE
  return debouncedValue;
}
