import { useState } from "react";

import Button from "@/components/Button";
import Input from "@/components/Input";
import { updateCurrentUser } from "@/services/auth";
import "./styles.css";

const ProfileForm = ({ user, onProfileUpdated }) => {
  const [firstName, setFirstName] = useState(user?.first_name ?? "");
  const [lastName, setLastName] = useState(user?.last_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number ?? "");

  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrors({});
    setSuccessMessage("");
    setIsSaving(true);

    try {
      await updateCurrentUser({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        phone_number: phoneNumber.trim(),
      });
      await onProfileUpdated();
      setSuccessMessage("Profile updated successfully.");
    } catch (error) {
      const serverFields = error?.fieldErrors || {};
      const hasFieldErrors = Object.keys(serverFields).length > 0;
      setErrors({
        ...serverFields,
        form: hasFieldErrors ? "" : error?.message || "Could not update profile.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="sm-card profile-section" aria-labelledby="edit-profile-heading">
      <div>
        <h2 id="edit-profile-heading" className="profile-section__title">
          Contact Details
        </h2>
        <p className="sm-card-subtitle">Update your staff display name, email, and phone number.</p>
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

      <form className="profile-form" onSubmit={handleSubmit} noValidate>
        <div className="profile-form__grid">
          <Input
            id="profile-first-name"
            label="First name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            error={errors.first_name}
          />
          <Input
            id="profile-last-name"
            label="Last name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            error={errors.last_name}
          />
          <Input
            id="profile-email"
            label="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <Input
            id="profile-phone"
            label="Phone number"
            type="tel"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
            error={errors.phone_number}
          />
        </div>

        <div>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>
    </section>
  );
};

export default ProfileForm;
