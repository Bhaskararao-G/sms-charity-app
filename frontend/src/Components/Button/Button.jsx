
import React from "react";
import "./Button.css";

const Button = ({ children = "Submit", onClick, type = "button", disabled = false }) => {
  return (
    <button
      type={type}
      className="custom-button"
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
