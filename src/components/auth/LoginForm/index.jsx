import { LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import Button from "@/components/Button";
import Input from "@/components/Input";
import PasswordInput from "@/components/PasswordInput";
import useAuth from "@/hooks/useAuth";
import "./styles.css";

const LoginForm = () => {
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const destination =
    (location.state?.from?.pathname || "/staff") + (location.state?.from?.search || "");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const trimmedIdentifier = username.trim();
    const nextErrors = {};
    if (!trimmedIdentifier) {
      nextErrors.username = "Enter your username or email.";
    }
    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login({ username: trimmedIdentifier, password });
      navigate(destination, { replace: true });
    } catch (error) {
      setFieldErrors(error?.fieldErrors || {});
      setFormError(error?.message || "Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-form-box">
      <div className="login-form-box__header">
        <div className="login-form-box__icon" aria-hidden="true">
          <LockKeyhole size={20} />
        </div>
        <span className="sm-badge sm-badge--success">Staff Portal</span>
        <h1 className="sm-card-title login-form-box__title">Sign in to Smart Menu</h1>
        <p className="sm-card-subtitle">
          Manage daily dish availability and menus for your assigned restaurant.
        </p>
      </div>

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="sm-alert-error" role="alert">
            {formError}
          </div>
        )}

        <Input
          id="staff-username"
          name="username"
          type="text"
          label="Username or email"
          autoComplete="username"
          placeholder="e.g. priya or priya@restaurant.com"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          disabled={isSubmitting}
          error={fieldErrors.username}
        />

        <PasswordInput
          id="staff-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={isSubmitting}
          error={fieldErrors.password}
        />

        <Button type="submit" fullWidth disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="login-form-box__footnote">
        Need a staff account?{" "}
        <Link to="/staff/register" className="sm-text-link">
          View subscription plans
        </Link>{" "}
        ·{" "}
        <Link to="/" className="sm-text-link">
          Back to home
        </Link>
      </p>
    </div>
  );
};

export default LoginForm;
