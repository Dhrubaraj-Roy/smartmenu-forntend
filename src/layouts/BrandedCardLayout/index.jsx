import ThemeToggle from "@/components/ThemeToggle";
import "./styles.css";

const BrandedCardLayout = ({ children, compact = false, maxWidth }) => {
  const classes = ["sm-card", compact ? "branded-card--compact" : ""].filter(Boolean).join(" ");

  return (
    <main className="branded-layout">
      <div className="branded-layout__theme no-print">
        <ThemeToggle />
      </div>
      <section className={classes} style={maxWidth ? { maxWidth } : undefined}>
        {children}
      </section>
    </main>
  );
};

export default BrandedCardLayout;
