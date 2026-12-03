import useAuth from "@/hooks/useAuth";
import "./styles.css";

const StaffProfilePage = () => {
  const { user } = useAuth();

  return (
    <section className="sm-card staff-profile-card">
      <span className="sm-badge sm-badge--success">Staff Account</span>
      <h1 className="sm-card-title staff-profile-card__title">Profile &amp; Security</h1>
      <dl className="staff-profile-grid">
        <div>
          <dt>Username</dt>
          <dd>{user?.username || "—"}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{user?.email || "—"}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{user?.phone_number || "—"}</dd>
        </div>
      </dl>
      <p className="sm-card-subtitle">
        Profile editing and password change controls will be completed in Milestone 5.
      </p>
    </section>
  );
};

export default StaffProfilePage;
