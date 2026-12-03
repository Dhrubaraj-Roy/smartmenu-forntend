import useAuth from "@/hooks/useAuth";
import ChangePasswordForm from "./components/ChangePasswordForm";
import ProfileForm from "./components/ProfileForm";
import "./styles.css";

function formatJoinedDate(dateString) {
  if (!dateString) {
    return "—";
  }
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return dateString;
  }
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const StaffProfilePage = () => {
  const { user, refreshUser } = useAuth();

  return (
    <div className="staff-profile-page">
      <section className="sm-card staff-profile-card">
        <span className="sm-badge sm-badge--success">Staff Account</span>
        <h1 className="sm-card-title staff-profile-card__title">Profile &amp; Security</h1>
        <p className="sm-card-subtitle">
          Manage your contact details and keep your login credentials up to date.
        </p>
        <dl className="staff-profile-grid">
          <div>
            <dt>Username</dt>
            <dd>{user?.username || "—"}</dd>
          </div>
          <div>
            <dt>Member since</dt>
            <dd>{formatJoinedDate(user?.date_joined)}</dd>
          </div>
        </dl>
      </section>

      <ProfileForm key={user?.id || "staff-user"} user={user} onProfileUpdated={refreshUser} />
      <ChangePasswordForm />
    </div>
  );
};

export default StaffProfilePage;
