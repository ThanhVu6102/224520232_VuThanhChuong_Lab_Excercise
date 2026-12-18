import React, { useEffect, useId, useRef, useState } from "react";
import { RegisterPayloadSchema } from "../types/post";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitProfile: (payload: { username: string; email: string }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ open, onClose, onSubmitProfile }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const usernameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open && typeof dialog.showModal === "function") {
      dialog.showModal();
    } else if (!open && dialog.open && typeof dialog.close === "function") {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const parsed = RegisterPayloadSchema.safeParse({
      username: formData.get("username"),
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid registration details");
      return;
    }

    setError(null);
    onSubmitProfile({ username: parsed.data.username, email: parsed.data.email });
    onClose();
  };

  return (
    <dialog ref={dialogRef} className="auth-dialog" aria-labelledby={`${usernameId}-title`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <header className="auth-form__header">
          <h2 id={`${usernameId}-title`}>Moderator / Reporter Sign In</h2>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close modal">
            Close
          </button>
        </header>

        <div className="field">
          <label htmlFor={usernameId}>Display Handle</label>
          <input id={usernameId} name="username" type="text" required autoComplete="username" />
        </div>

        <div className="field">
          <label htmlFor={emailId}>Email</label>
          <input id={emailId} name="email" type="email" required autoComplete="email" />
        </div>

        <div className="field">
          <label htmlFor={passwordId}>Passphrase</label>
          <input id={passwordId} name="password" type="password" required minLength={8} autoComplete="current-password" />
        </div>

        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}

        <div className="auth-form__actions">
          <button type="submit" className="btn-primary">
            Continue
          </button>
        </div>
      </form>
    </dialog>
  );
};
