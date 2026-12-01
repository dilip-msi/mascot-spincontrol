import { startTransition, type FormEvent } from "react";

/**
 * Submits a form to a server action without React's automatic form reset, so a
 * visitor who gets an error ("please fill in…") keeps what they typed.
 * The form keeps its `action` too, so it still works before JavaScript loads.
 */
export function useFormSubmit(action: (data: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };
}
