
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
  const validateEmail = (value)=> {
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

    // Email empty validation
    if (!email.trim()) {
      setShowError(true);
      setEmailError(true);
      setMessage("Please enter email address");
      return;
    }

    // Email format validation
    if (!validateEmail(email)) {
      setShowError(true);
      setEmailError(true);
      setMessage("Please enter a valid email address");
      return;
    }

    // Password empty validation
    if (!password.trim()) {
      setShowError(true);
      setPasswordError(true);
      setMessage("Please enter password");
      return;
    }

    // Password length validation
    if (password.length < 8) {
      setShowError(true);
      setPasswordError(true);
      setMessage(
        "Please enter a valid password (minimum 8 characters)"
      );
      return;
    }

    // Validation successful
    setShowSuccess(true);
    setMessage("Login validation successful!");

    console.log({
      email: email.trim(),
      password,
    });

    // Add your login API call here.
sessionStorage.setItem("isLoggedIn", "true");
    // Navigate after successful login validation
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-4">

      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

        {/* Login Header */}
        <div className="text-center mb-5">
          <h2 className="text-2xl font-bold text-gray-800">
            Login
          </h2>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <FaCircleCheck className="shrink-0 text-lg" />
            <span>{message}</span>
          </div>
        )}

        <form
          onSubmit={handleLogin}
          noValidate
          className="flex flex-col gap-4"
        >

          {/* Email */}
          <div>
            <Form.Label className="block text-sm font-semibold text-gray-700">
              Email Address
              <span className="ml-1 text-red-500">*</span>
            </Form.Label>

            <div className="relative">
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
                className={`w-full rounded-sm border py-1.5 text-sm outline-none transition
                  ${
                    emailError
                      ? "border-red-500 focus:ring-2 focus:ring-red-100"
                      : emailTouched &&
                          email.trim() &&
                          validateEmail(email)
                        ? "border-green-500 focus:ring-2 focus:ring-green-100"
                        : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  }`}
              />

              {/* Email Status Icon */}
              {emailError ? (
                <FaCircleExclamation className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
              ) : emailTouched &&
                email.trim() &&
                validateEmail(email) ? (
                <FaCircleCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
              ) : null}
            </div>

            {/* Email Error */}
            {showError && emailError && (
              <p className="mt-2 flex items-center gap-2 text-sm text-red-600">
                <FaCircleExclamation className="shrink-0" />
                {message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <Form.Label className="mb-2 block text-sm font-semibold text-gray-700">
              Password
              <span className="ml-1 text-red-500">*</span>
            </Form.Label>

            <div className="relative">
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
                className={`w-full rounded-lg border py-1.5 text-sm outline-none transition
                  ${
                    passwordError
                      ? "border-red-500 focus:ring-2 focus:ring-red-100"
                      : passwordTouched && password.length >= 8
                        ? "border-green-500 focus:ring-2 focus:ring-green-100"
                        : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  }`}
              />

              {/* Password Status / Visibility Icon */}
              {passwordError ? (
                <FaCircleExclamation className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
              ) : passwordTouched && password.length >= 8 ? (
                <FaCircleCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600"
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
              )}
            </div>

            {/* Password Error */}
            {showError && passwordError && (
              <p className="mt-2 flex items-center gap-2 text-sm text-red-600">
                <FaCircleExclamation className="shrink-0" />
                {message}
              </p>
            )}
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Login Button */}
          <SButton label="Login" type="submit" />

        </form>

        {/* Signup Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
