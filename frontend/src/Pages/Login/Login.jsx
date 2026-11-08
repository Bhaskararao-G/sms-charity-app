
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Form from "react-bootstrap/Form";

import {
  FaEyeSlash,
  FaRegEye,
  FaCircleCheck,
  FaCircleExclamation,
} from "react-icons/fa6";

import SButton from "../../components/shared/Button/Button";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [message, setMessage] = useState("");

  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);

  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  // Email validation
  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value.trim());
  };

  // Handle Login
  const handleLogin = (e) => {
    e.preventDefault();

    setShowError(false);
    setShowSuccess(false);
    setEmailError(false);
    setPasswordError(false);

    setEmailTouched(true);
    setPasswordTouched(true);

    if (!email.trim()) {
      setShowError(true);
      setEmailError(true);
      setMessage("Please enter email address");
      return;
    }

    if (!validateEmail(email)) {
      setShowError(true);
      setEmailError(true);
      setMessage("Please enter a valid email address");
      return;
    }

    if (!password.trim()) {
      setShowError(true);
      setPasswordError(true);
      setMessage("Please enter password");
      return;
    }

    if (password.length < 8) {
      setShowError(true);
      setPasswordError(true);
      setMessage(
        "Please enter a valid password (minimum 8 characters)"
      );
      return;
    }

    // Frontend validation successful
    setShowSuccess(true);
    setMessage("Login validation successful!");

    // TODO: Replace with real authentication API.
    // Only set isLoggedIn after the server confirms login.
    // sessionStorage.setItem("isLoggedIn", "true");
    // navigate("/dashboard", { replace: true });
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* Login Header */}
        <div className="login-header">
          <h2 className="login-title">Login</h2>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="login-success-message">
            <FaCircleCheck className="login-error-icon" />
            <span>{message}</span>
          </div>
        )}

        <form
          onSubmit={handleLogin}
          noValidate
          className="login-form"
        >

          {/* Email */}
          <div className="login-field">
            <Form.Label className="login-label">
              Email Address
              <span className="login-required">*</span>
            </Form.Label>

            <div className="login-input-wrapper">
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError(false);
                  setShowError(false);
                  setShowSuccess(false);
                  setEmailTouched(true);
                }}
                onBlur={() => setEmailTouched(true)}
                className={`login-input ${
                  emailError
                    ? "login-input-error"
                    : emailTouched &&
                        email.trim() &&
                        validateEmail(email)
                      ? "login-input-success"
                      : ""
                }`}
              />

              {emailError ? (
                <FaCircleExclamation
                  className="login-status-icon login-icon-error"
                />
              ) : emailTouched &&
                email.trim() &&
                validateEmail(email) ? (
                <FaCircleCheck
                  className="login-status-icon login-icon-success"
                />
              ) : null}
            </div>

            {showError && emailError && (
              <p className="login-error-message">
                <FaCircleExclamation className="login-error-icon" />
                {message}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="login-field">
            <Form.Label className="login-label">
              Password
              <span className="login-required">*</span>
            </Form.Label>

            <div className="login-input-wrapper">
              <Form.Control
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError(false);
                  setShowError(false);
                  setShowSuccess(false);
                  setPasswordTouched(true);
                }}
                onBlur={() => setPasswordTouched(true)}
                className={`login-input ${
                  passwordError
                    ? "login-input-error"
                    : passwordTouched && password.length >= 8
                      ? "login-input-success"
                      : ""
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="login-password-toggle"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <FaRegEye size={18} />
                ) : (
                  <FaEyeSlash size={18} />
                )}
              </button>
            </div>

            {showError && passwordError && (
              <p className="login-error-message">
                <FaCircleExclamation className="login-error-icon" />
                {message}
              </p>
            )}
          </div>

          {/* Forgot Password */}
          <div className="login-forgot-wrapper">
            <Link
              to="/forgot-password"
              className="login-forgot-link"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Login Button */}
          <SButton label="Login" type="submit" />

        </form>

        {/* Signup Link */}
        <div className="login-signup-wrapper">
          <p className="login-signup-text">
            Don't have an account?{" "}
            <Link to="/signup" className="login-signup-link">
              Sign Up
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
