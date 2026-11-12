
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Form } from "react-bootstrap";
import axios from "axios";
import { toast } from "react-toastify";

import {
  FaCheckCircle,
  FaTimesCircle,
  FaArrowLeft,
} from "react-icons/fa";

import SButton from "../../components/shared/Button/Button";


import "./ForgotPassword.css";
import apiServer from "../../services/authService";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Email validation
  const emailValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  // Error validation
  const error = !email.trim()
    ? "Email address is required"
    : !emailValid
    ? "Please enter a valid email address"
    : "";

  const showError = (touched || submitted) && !!error;
  const showSuccess = (touched || submitted) && !error;

  // Handle Email Change
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setSubmitted(false);
  };

  // Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitted(true);
    setTouched(true);

    if (!email.trim() || !emailValid) {
      return;
    }

    try {
      setLoading(true);

      const response = await axios({
        url: apiServer.ForgotPassword.url,
        method: apiServer.ForgotPassword.method,
        data: {
          email: email.trim(),
        },
      });

      console.log("Forgot Password Response:", response.data);

      toast.success(
        response.data?.message ||
        "Password reset instructions have been sent to your email."
      );

      setEmail("");
      setTouched(false);
      setSubmitted(false);

    } catch (error) {
      console.error(
        "Forgot Password Error:",
        error.response?.data || error.message
      );

      toast.error(
        error.response?.data?.message ||
        "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">
        <div className="forgot-card-content">

          {/* Header */}
          <div className="forgot-header">
            <h4 className="forgot-title">
              Forgot Password?
            </h4>
          </div>

          {/* Description */}
          <p className="forgot-description">
            Enter your registered email address to receive
            password reset instructions.
          </p>

          {/* Forgot Password Form */}
          <Form onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <Form.Group className="forgot-form-group">

              <Form.Label className="forgot-label">
                Email Address
                <span className="forgot-required">*</span>
              </Form.Label>

              <div className="forgot-input-wrapper">

                <Form.Control
                  type="email"
                  size="md"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={() => setTouched(true)}
                  className={`forgot-input ${
                    showError
                      ? "forgot-input-error"
                      : showSuccess
                      ? "forgot-input-success"
                      : "forgot-input-default"
                  }`}
                  aria-invalid={showError}
                  aria-describedby={
                    showError ? "email-error" : undefined
                  }
                />

                {/* Error Icon */}
                {showError && (
                  <FaTimesCircle className="forgot-error-icon" />
                )}

                {/* Success Icon */}
                {/* {showSuccess && (
                  <FaCheckCircle className="forgot-success-icon" />
                )} */}

              </div>

              {/* Email Error Message */}
              {showError && (
                <p
                  id="email-error"
                  className="forgot-error-message"
                >
                  <FaTimesCircle className="forgot-error-message-icon" />
                  {error}
                </p>
              )}

            </Form.Group>

            {/* Submit Button */}
            <SButton
              className="forgot-submit"
              type="submit"
              label={loading ? "Sending..." : "Reset Password"}
              disabled={loading}
            />

          </Form>

          {/* Back to Login */}
          <div className="forgot-back-wrapper">
            <Link
              to="/"
              className="forgot-back-link"
            >
              <FaArrowLeft />
              Back to Login
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
