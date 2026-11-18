
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Card, Form } from "react-bootstrap";

import {
  FaEyeSlash,
  FaRegEye,
  FaCircleCheck,
  FaCircleExclamation,
} from "react-icons/fa6";

import SButton from "../../components/shared/Button/Button";



import "./Login.css";
import apiServer from "../../services/authService";
import axios from "axios";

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

  const [isLoading, setIsLoading] = useState(false);

  // Email validation
  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value.trim());
  };

  // Login API
  const handleLogin = async (e) => {
    e.preventDefault();

    setShowError(false);
    setShowSuccess(false);
    setEmailError(false);
    setPasswordError(false);

    setEmailTouched(true);
    setPasswordTouched(true);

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
    if (!password.trim()) {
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

    try {
      setIsLoading(true);

      // Clear old authentication data
      sessionStorage.removeItem("isLoggedIn");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("email");

      // API request
      const response = await axios({
        url: apiServer.Login.url,
        method: apiServer.Login.method,
        data: {
          email: email.trim().toLowerCase(),
          password: password,
        },
      });

      const result = response.data;

      // Extract token
      const token =
        result?.token ||
        result?.data?.token ||
        result?.accessToken ||
        result?.data?.accessToken;

      // Extract user
      const user =
        result?.user ||
        result?.data?.user ||
        result?.data;

      // Save authentication details
      if (token) {
        sessionStorage.setItem("token", token);
      }

      if (user && typeof user === "object") {
        sessionStorage.setItem("user", JSON.stringify(user));
      }

      sessionStorage.setItem(
        "email",
        email.trim().toLowerCase()
      );

      sessionStorage.setItem("isLoggedIn", "true");

      setShowError(false);
      setShowSuccess(true);
      setMessage(result?.message || "Login successful!");

      // Navigate to dashboard
      navigate("/dashboard", { replace: true });

    } catch (error) {
      console.error("Login Error:", error);

      setShowSuccess(false);
      setShowError(true);

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (error.code === "ERR_NETWORK"
          ? "Unable to connect to server. Please check your backend."
          : "Invalid email or password");

      setMessage(errorMessage);

      if (error.response?.status === 401) {
        setEmailError(true);
        setPasswordError(true);
      }

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Card className="login-container border-0">

        {/* Login Header */}
        <div className="login-header">
          <h2 className="login-title">Login</h2>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <Alert variant="success" className="login-success-message">
            <FaCircleCheck className="login-error-icon" />
            <span>{message}</span>
          </Alert>
        )}

        {/* Login Form */}
        <Form
          onSubmit={handleLogin}
          noValidate
          className="login-form"
        >

          {/* Email */}
          <Form.Group className="login-field" controlId="login-email">

            <Form.Label className="login-label">
              Email Address
              <span className="login-required">*</span>
            </Form.Label>

            <div className="login-input-wrapper">

              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={email}
                disabled={isLoading}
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

              {emailError && (
                <FaCircleExclamation
                  className="login-status-icon login-icon-error"
                />
              )}

            </div>

            {showError && emailError && (
              <Form.Control.Feedback type="invalid" className="login-error-message">
                <FaCircleExclamation className="login-error-icon" />
                {message}
              </Form.Control.Feedback>
            )}

          </Form.Group>

          {/* Password */}
          <Form.Group className="login-field" controlId="login-password">

            <Form.Label className="login-label">
              Password
              <span className="login-required">*</span>
            </Form.Label>

            <div className="login-input-wrapper">

              <Form.Control
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                disabled={isLoading}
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

              {passwordError ? (
                <FaCircleExclamation
                  className="login-status-icon login-icon-error"
                />
              ) : (
                <SButton
                  type="button"
                  variant="plain"
                  onClick={() => setShowPassword(!showPassword)}
                  className="login-password-toggle"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  disabled={isLoading}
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
              <Form.Control.Feedback type="invalid" className="login-error-message">
                <FaCircleExclamation className="login-error-icon" />
                {message}
              </Form.Control.Feedback>
            )}

          </Form.Group>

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
          <SButton
            label={isLoading ? "Logging in..." : "Login"}
            type="submit"
            disabled={isLoading}
          />

        </Form>

        {/* Signup Link */}
        <div className="login-signup-wrapper">
          <p className="login-signup-text">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="login-signup-link"
            >
              Sign Up
            </Link>
          </p>
        </div>

      </Card>
    </div>
  );
};

export default Login;
