import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";

import {
  FaEyeSlash,
  FaRegEye,
  FaCircleCheck,
  FaCircleExclamation,
} from "react-icons/fa6";

const Signup = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [message, setMessage] = useState("");

  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [confirmPasswordError, setConfirmPasswordError] = useState(false);

  const [nameTouched, setNameTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

  // Email validation
  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value.trim());
  };

  // Handle Signup
  const handleSignup = (e) => {
    e.preventDefault();

    setShowError(false);
    setShowSuccess(false);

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
      setMessage("Password must contain at least 8 characters");
      return;
    }

    // Confirm password validation
    if (!confirmPassword.trim()) {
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

    // Success
    setShowSuccess(true);
    setMessage("Signup validation successful!");

    console.log({
      name: name.trim(),
      email: email.trim(),
      password,
    });
     navigate("/");

    // Add your signup API call here
  };
  

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-4">
      <div className="w-full max-w-md rounded-xl bg-white p-4 shadow-lg">
        {/* Signup Header */}
        <div className="text-center mb-4">
          <h3 className="text-2xl font-bold text-gray-800">Create Account</h3>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <FaCircleCheck className="shrink-0 text-lg" />
            <span>{message}</span>
          </div>
        )}

        <form
          onSubmit={handleSignup}
          noValidate
          className="flex flex-col gap-3"
        >
          {/* Name */}
          <div>
            <Form.Label className="mb-2 block text-sm font-semibold text-gray-700">
              Full Name <span className="ml-1 text-red-500">*</span>
            </Form.Label>

            <div className="relative">
              <Form.Control
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError(false);
                  setShowError(false);
                  setShowSuccess(false);
                  setNameTouched(true);
                }}
                onBlur={() => setNameTouched(true)}
                className={`w-full rounded-sm border py-1.5 text-sm outline-none transition
                  ${
                    nameError
                      ? "border-red-500 focus:ring-2 focus:ring-red-100"
                      : nameTouched && name.trim().length >= 3
                        ? "border-green-500 focus:ring-2 focus:ring-green-100"
                        : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  }`}
              />

              {nameError ? (
                <FaCircleExclamation className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
              ) : nameTouched && name.trim().length >= 3 ? (
                <FaCircleCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
              ) : null}
            </div>

            {showError && nameError && (
              <p className="mt-2 flex items-center gap-2 text-sm text-red-600">
                <FaCircleExclamation />
                {message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <Form.Label className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address <span className="ml-1 text-red-500">*</span>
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
                      : emailTouched && email.trim() && validateEmail(email)
                        ? "border-green-500 focus:ring-2 focus:ring-green-100"
                        : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  }`}
              />

              {emailError ? (
                <FaCircleExclamation className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
              ) : emailTouched && email.trim() && validateEmail(email) ? (
                <FaCircleCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
              ) : null}
            </div>

            {showError && emailError && (
              <p className="mt-2 flex items-center gap-2 text-sm text-red-600">
                <FaCircleExclamation />
                {message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <Form.Label className="mb-2 block text-sm font-semibold text-gray-700">
              Password <span className="ml-1 text-red-500">*</span>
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

              {passwordError ? (
                <FaCircleExclamation className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
              ) : passwordTouched && password.length >= 8 ? (
                <FaCircleCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <FaRegEye size={18} />
                  ) : (
                    <FaEyeSlash size={18} />
                  )}
                </button>
              )}
            </div>

            {showError && passwordError && (
              <p className="mt-2 flex items-center gap-2 text-sm text-red-600">
                <FaCircleExclamation />
                {message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <Form.Label className="mb-2 block text-sm font-semibold text-gray-700">
              Confirm Password <span className="ml-1 text-red-500">*</span>
            </Form.Label>

            <div className="relative">
              <Form.Control
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setConfirmPasswordError(false);
                  setShowError(false);
                  setShowSuccess(false);
                  setConfirmPasswordTouched(true);
                }}
                onBlur={() => setConfirmPasswordTouched(true)}
                className={`w-full rounded-lg border py-1.5 text-sm outline-none transition
                  ${
                    confirmPasswordError
                      ? "border-red-500 focus:ring-2 focus:ring-red-100"
                      : confirmPasswordTouched &&
                          confirmPassword.length > 0 &&
                          password === confirmPassword
                        ? "border-green-500 focus:ring-2 focus:ring-green-100"
                        : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  }`}
              />

              {confirmPasswordError ? (
                <FaCircleExclamation className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
              ) : confirmPasswordTouched &&
                confirmPassword.length > 0 &&
                password === confirmPassword ? (
                <FaCircleCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600"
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
                </button>
              )}
            </div>

            {showError && confirmPasswordError && (
              <p className="mt-2 flex items-center gap-2 text-sm text-red-600">
                <FaCircleExclamation />
                {message}
              </p>
            )}
          </div>

          {/* Signup Button */}
          <Button type="submit" variant="primary" className="w-full mt-2">
            Sign Up
          </Button>
        </form>

        {/* Login Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link
              to="/"
              className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
