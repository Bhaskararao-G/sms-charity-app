import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Card, Form } from "react-bootstrap";
import axios from "axios";
import { useNotifications } from "../../components/shared/Toast/useNotifications";

import {
  FaEyeSlash,
  FaRegEye,
  FaCircleCheck,
  FaCircleExclamation,
} from "react-icons/fa6";

import SButton from "../../components/shared/Button/Button";

import "./signup.css";
import apiServer from "../../services/authService";

const Signup = () => {
  const notify = useNotifications();
  const navigate = useNavigate();

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Messages
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [message, setMessage] = useState("");

  // Field errors
  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [confirmPasswordError, setConfirmPasswordError] = useState(false);

  // Touched fields
  const [nameTouched, setNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

  // Loading
  const [loading, setLoading] = useState(false);

  // Email validation
  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value.trim());
  };

  // Input class helper
  const getInputClass = (hasError, isValid) => {
    if (hasError) return "signup-input signup-input-error";

    if (isValid) return "signup-input signup-input-success";

    return "signup-input signup-input-default";
  };

  // Reset messages
  const resetMessages = () => {
    setShowError(false);
    setShowSuccess(false);
    setMessage("");
  };

  // Signup API
  const handleSignup = async (e) => {
    e.preventDefault();

    resetMessages();

    setNameError(false);
    setEmailError(false);
    setPasswordError(false);
    setConfirmPasswordError(false);

    setNameTouched(true);
    setEmailTouched(true);
    setPasswordTouched(true);
    setConfirmPasswordTouched(true);

    // Name validation
    if (!name.trim()) {
      setShowError(true);
      setNameError(true);
      setMessage("Please enter your full name");
      return;
    }

    if (name.trim().length < 3) {
      setShowError(true);
      setNameError(true);
      setMessage("Name must contain at least 3 characters");
      return;
    }

    // Email validation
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

    // Password validation
    if (!password) {
      setShowError(true);
      setPasswordError(true);
      setMessage("Please enter password");
      return;
    }

    if (password.length < 8) {
      setShowError(true);
      setPasswordError(true);
      setMessage("Password must contain at least 8 characters");
      return;
    }

    // Confirm password validation
    if (!confirmPassword) {
      setShowError(true);
      setConfirmPasswordError(true);
      setMessage("Please confirm your password");
      return;
    }

    if (password !== confirmPassword) {
      setShowError(true);
      setConfirmPasswordError(true);
      setMessage("Passwords do not match");
      return;
    }

    // API request
    try {
      setLoading(true);

      const response = await axios({
        url: apiServer.Register.url,
        method: apiServer.Register.method,
        headers: {
          "Content-Type": "application/json",
        },
        
        data: {
          fullName: name.trim(),
          email: email.trim().toLowerCase(),
          password: password,
        },
      });

      if (response.status === 201 && response.data.user) {
        
        setShowSuccess(true);
        setShowError(false);

        setMessage(response.data.message || "Registration successful!");

        notify(response.data.message || "Account created successfully!", "success");

        // Clear form
        setName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");

        setNameTouched(false);
        setEmailTouched(false);
        setPasswordTouched(false);
        setConfirmPasswordTouched(false);

        // Navigate to login
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setShowError(true);
        setMessage(response.data.message || "Registration failed");

        notify(response.data.message || "Registration failed", "danger");
      }
    } catch (error) {
      console.error("Signup Error:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again.";

      setShowError(true);
      setShowSuccess(false);
      setMessage(errorMessage);

      // Show backend error
      notify(errorMessage, "danger");

      // Highlight relevant fields if backend provides an error
      if (error.response?.status === 409) {
        setEmailError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <Card className="signup-card border-0">
        {/* Header */}
        <div className="signup-header">
          <h3 className="signup-title">Create Account</h3>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <Alert variant="success" className="signup-success-message">
            <FaCircleCheck className="shrink-0 text-lg" />
            <span>{message}</span>
          </Alert>
        )}

        {/* Signup Form */}
        <Form onSubmit={handleSignup} noValidate className="signup-form">
          {/* Full Name */}
          <Form.Group className="signup-group" controlId="signup-full-name">
            <Form.Label className="signup-label">
              Full Name <span className="signup-required">*</span>
            </Form.Label>

            <div className="signup-input-wrapper">
              <Form.Control
                type="text"
                placeholder="Enter your full name"
                value={name}
                disabled={loading}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError(false);
                  resetMessages();
                  setNameTouched(true);
                }}
                onBlur={() => setNameTouched(true)}
                className={getInputClass(
                  nameError,
                  nameTouched && name.trim().length >= 3,
                )}
              />

              {nameError && (
                <FaCircleExclamation className="signup-icon signup-icon-error" />
              )}
            </div>

            {showError && nameError && (
              <Form.Control.Feedback type="invalid" className="signup-error-message">
                <FaCircleExclamation />
                {message}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* Email */}
          <Form.Group className="signup-group" controlId="signup-email">
            <Form.Label className="signup-label">
              Email Address <span className="signup-required">*</span>
            </Form.Label>

            <div className="signup-input-wrapper">
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={email}
                disabled={loading}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError(false);
                  resetMessages();
                  setEmailTouched(true);
                }}
                onBlur={() => setEmailTouched(true)}
                className={getInputClass(
                  emailError,
                  emailTouched &&
                    email.trim().length > 0 &&
                    validateEmail(email),
                )}
              />

              {emailError && (
                <FaCircleExclamation className="signup-icon signup-icon-error" />
              )}
            </div>

            {showError && emailError && (
              <Form.Control.Feedback type="invalid" className="signup-error-message">
                <FaCircleExclamation />
                {message}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* Password */}
          <Form.Group className="signup-group" controlId="signup-password">
            <Form.Label className="signup-label">
              Password <span className="signup-required">*</span>
            </Form.Label>

            <div className="signup-input-wrapper">
              <Form.Control
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                disabled={loading}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError(false);
                  resetMessages();
                  setPasswordTouched(true);
                }}
                onBlur={() => setPasswordTouched(true)}
                className={getInputClass(
                  passwordError,
                  passwordTouched && password.length >= 8,
                )}
              />

              {passwordError ? (
                <FaCircleExclamation className="signup-icon signup-icon-error" />
              ) : (
                <SButton
                  type="button"
                  variant="plain"
                  onClick={() => setShowPassword(!showPassword)}
                  className="signup-password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <FaRegEye size={18} />
                  ) : (
                    <FaEyeSlash size={18} />
                  )}
                </SButton>
              )}
            </div>

            {showError && passwordError && (
              <Form.Control.Feedback type="invalid" className="signup-error-message">
                <FaCircleExclamation />
                {message}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* Confirm Password */}
          <Form.Group className="signup-group" controlId="signup-confirm-password">
            <Form.Label className="signup-label">
              Confirm Password <span className="signup-required">*</span>
            </Form.Label>

            <div className="signup-input-wrapper">
              <Form.Control
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                disabled={loading}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setConfirmPasswordError(false);
                  resetMessages();
                  setConfirmPasswordTouched(true);
                }}
                onBlur={() => setConfirmPasswordTouched(true)}
                className={getInputClass(
                  confirmPasswordError,
                  confirmPasswordTouched &&
                    confirmPassword.length > 0 &&
                    password === confirmPassword,
                )}
              />

              {confirmPasswordError ? (
                <FaCircleExclamation className="signup-icon signup-icon-error" />
              ) : (
                <SButton
                  type="button"
                  variant="plain"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="signup-password-toggle"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <FaRegEye size={18} />
                  ) : (
                    <FaEyeSlash size={18} />
                  )}
                </SButton>
              )}
            </div>

            {showError && confirmPasswordError && (
              <Form.Control.Feedback type="invalid" className="signup-error-message">
                <FaCircleExclamation />
                {message}
              </Form.Control.Feedback>
            )}
          </Form.Group>

          {/* Signup Button */}
          <SButton
            type="submit"
            label={loading ? "Creating Account..." : "SignUp"}
            disabled={loading}
          />
        </Form>

        {/* Login Link */}
        <div className="signup-login-section">
          <p className="signup-login-text">
            Already have an account?{" "}
            <Link to="/login" className="signup-login-link">
              Login
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Signup;
