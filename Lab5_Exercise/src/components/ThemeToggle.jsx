import { memo } from "react";
import { Moon, Sun } from "lucide-react";
import { useAppDispatch } from "../context/AppProvider.jsx";

// Reads dispatch only, so state changes (pages, messages) never re-render it.
// The visible icon follows <html data-theme> via CSS instead of reading state.
export const ThemeToggle = memo(function ThemeToggle() {
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      aria-label="Toggle colour theme"
      onClick={() => dispatch({ type: "TOGGLE_THEME" })}
    >
      <Sun className="icon-light" aria-hidden="true" />
      <Moon className="icon-dark" aria-hidden="true" />
    </button>
  );
});
