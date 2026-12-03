import "./styles.css";

const Button = ({
  children,
  variant = "primary",
  fullWidth = false,
  className = "",
  type = "button",
  ...rest
}) => {
  const classes = ["sm-btn", `sm-btn--${variant}`, fullWidth ? "sm-btn--full" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
};

export default Button;
