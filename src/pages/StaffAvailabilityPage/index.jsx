import useAuth from "@/hooks/useAuth";
import "./styles.css";

const StaffAvailabilityPage = () => {
  const { user } = useAuth();

  return (
    <section className="sm-card staff-availability-card">
      <span className="sm-badge sm-badge--success">Authenticated Session Active</span>
      <h1 className="sm-card-title staff-availability-card__title">Daily Availability Board</h1>
      <p className="sm-card-subtitle">
        Signed in as <strong>{user?.username}</strong>. One-tap availability toggles and bulk
        updates for your assigned restaurants will be built here in Milestone 4.
      </p>
    </section>
  );
};

export default StaffAvailabilityPage;
