import { useState } from "react";

import Button from "@/components/Button";
import PasswordInput from "@/components/PasswordInput";
import { changePassword } from "@/services/auth";
import "./styles.css";

const ChangePasswordForm = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccessMessage("");

    const clientErrors = {};
    if (!oldPassword) {
      clientErrors.old_password = "Current password is required.";
    }
    if (newPassword.length < 8) {
      clientErrors.new_password = "New password must be at least 8 characters.";
    }
    if (confirmPassword !== newPassword) {
      clientErrors.confirm_password = "New passwords do not match.";
    }

    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      await changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMessage("Password updated successfully.");
    } catch (error) {
      const serverFields = error?.fieldErrors || {};
      const hasFieldErrors = Object.keys(serverFields).length > 0;
      setErrors({
        ...serverFields,
        form: hasFieldErrors ? "" : error?.message || "Could not update password.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="sm-card password-section" aria-labelledby="change-password-heading">
      <div>
        <h2 id="change-password-heading" className="password-section__title">
          Change Password
        </h2>
        <p className="sm-card-subtitle">
          Choose a strong password of at least 8 characters to keep your staff account secure.
        </p>
      </div>

      {successMessage && (
        <div className="sm-alert-success" role="status">
          {successMessage}
        </div>
      )}
      {errors.form && (
        <div className="sm-alert-error" role="alert">
          {errors.form}
        </div>
      )}

      <form className="password-form" onSubmit={handleSubmit} noValidate>
        <div className="password-form__fields">
          <PasswordInput
            id="current-password"
            label="Current password"
            autoComplete="current-password"
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
            error={errors.old_password}
          />
          <PasswordInput
            id="new-password"
            label="New password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            error={errors.new_password}
          />
          <PasswordInput
            id="confirm-new-password"
            label="Confirm new password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={errors.confirm_password}
          />
        </div>

        <div>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Updating…" : "Update password"}
          </Button>
        </div>
      </form>
    </section>
  );
};

export default ChangePasswordForm;
