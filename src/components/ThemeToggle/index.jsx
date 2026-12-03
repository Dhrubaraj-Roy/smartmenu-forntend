import { Moon, Sun } from "lucide-react";

import useTheme from "@/hooks/useTheme";
import "./styles.css";

const ThemeToggle = ({ compact = false, className = "" }) => {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      className={`sm-theme-toggle ${compact ? "sm-theme-toggle--compact" : ""} ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
      {!compact && <span>{isDark ? "Light" : "Dark"}</span>}
    </button>
  );
};

export default ThemeToggle;
