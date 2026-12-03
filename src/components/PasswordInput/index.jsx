import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import "@/components/Input/styles.css";
import "./styles.css";

const PasswordInput = ({ id, label, error, className = "", ...rest }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="sm-field">
      {label && (
        <label className="sm-field__label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="sm-password-wrap">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          className={`sm-field__input sm-password-wrap__input ${className}`.trim()}
          aria-invalid={Boolean(error)}
          {...rest}
        />
        <button
          type="button"
          className="sm-password-wrap__toggle"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="sm-field__error">{error}</p>}
    </div>
  );
};

export default PasswordInput;
