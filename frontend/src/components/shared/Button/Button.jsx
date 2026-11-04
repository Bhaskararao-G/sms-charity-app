import React from "react";
import { Button as BootstrapButton, Spinner } from "react-bootstrap";
import "./Button.css";

const SButton = ({
  label = "Submit",
  onClick,
  type = "button",
  variant = "primary",
  size,
  disabled = false,
  loading = false,
  fullWidth = false,
  className = "",
}) => {
  return (
    <BootstrapButton
      type={type}
      variant={variant}
      size={size}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        custom-button
        ${fullWidth ? "w-100" : ""}
        ${className}
      `.trim()}
    >
      {loading ? (
        <>
          <Spinner
            as="span"
            animation="border"
            size="sm"
            role="status"
            aria-hidden="true"
            className="me-2"
          />
          Please wait...
        </>
      ) : (
        label
      )}
    </BootstrapButton>
  );
};

export default SButton;