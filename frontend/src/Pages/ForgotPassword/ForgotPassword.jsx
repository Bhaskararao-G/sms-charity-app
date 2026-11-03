import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaArrowLeft,
} from "react-icons/fa";
import "./forgotpassword.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const error = !email.trim()
    ? "Email address is required"
    : !emailValid
      ? "Please enter a valid email address"
      : "";

  const showError = (touched || submitted) && error;
  const showSuccess = (touched || submitted) && !error;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (!emailValid) return;

    console.log("Forgot Password Email:", email.trim());

    alert("Password reset request submitted successfully!");

    // Connect your forgot password API here.
  };

  return (
    <div className="forgot-container container-fluid min-vh-100 d-flex justify-content-center align-items-center">
      <div className="forgot-card card border-0 shadow-lg">
        <div className="card-body">
          {/* Header */}
          <div className="text-center mb-4">
            <h4 className="forgot-title">Forgot Password?</h4>           
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="mb-4">
              <label className="forgot-label">
                Email Address <span className="required-star">*</span>
              </label>

              <div className="forgot-input-wrapper">
                <input
                  type="email"
                  className={`form-control form-control-sm forgot-input ${
                    showError
                      ? "is-invalid-custom"
                      : showSuccess
                        ? "is-valid-custom"
                        : ""
                  }`}
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched(true)}
                />

                {showError && (
                  <FaTimesCircle className="forgot-validation-icon error-icon" />
                )}

                {showSuccess && (
                  <FaCheckCircle className="forgot-validation-icon success-icon" />
                )}
              </div>

              {showError && <small className="forgot-error">{error}</small>}
            </div>

            {/* Submit */}
            <button type="submit" className="btn forgot-btn w-100">
              Reset Password
            </button>
          </form>

          {/* Back to Login */}
          <div className="text-center mt-4">
            <Link to="/" className="back-login-link flex items-center justify-between">
              <FaArrowLeft className="me-2" />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
