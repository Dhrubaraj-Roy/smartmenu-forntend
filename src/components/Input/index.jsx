import "./styles.css";

const Input = ({ id, label, error, className = "", ...rest }) => {
  return (
    <div className="sm-field">
      {label && (
        <label className="sm-field__label" htmlFor={id}>
          {label}
        </label>
      )}
      <input
        id={id}
        className={`sm-field__input ${className}`.trim()}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error && <p className="sm-field__error">{error}</p>}
    </div>
  );
};

export default Input;
