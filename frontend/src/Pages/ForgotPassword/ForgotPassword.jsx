
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Form, Button } from "react-bootstrap";

import {
  FaCheckCircle,
  FaTimesCircle,
  FaArrowLeft,
} from "react-icons/fa";

// import "./forgotpassword.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");

  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Email validation
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    email.trim()
  );

  // Error validation
  const error = !email.trim()
    ? "Email address is required"
    : !emailValid
    ? "Please enter a valid email address"
    : "";

  const showError = (touched || submitted) && !!error;
  const showSuccess = (touched || submitted) && !error;

  // Handle Submit
  const handleSubmit = (e) => {
    e.preventDefault();

    setSubmitted(true);
    setTouched(true);

    if (!email.trim() || !emailValid) {
      return;
    }

    // console.log("Forgot Password Email:", email.trim());

    // alert("Password reset request submitted successfully!");

    // Connect your forgot password API here.
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-4">

      <div className="w-full max-w-md rounded-xl border-0 bg-white shadow-lg">

        <div className="p-6 sm:p-8">

          {/* Header */}
          <div className="mb-6 text-center">

            <h4 className="text-2xl font-bold text-gray-800">
              Forgot Password?
            </h4>

          </div>

          {/* Forgot Password Form */}
          <Form onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <Form.Group className="pb-6">

              <Form.Label className="mb-2 block text-base font-semibold text-gray-700">

                Email Address

                <span className="ml-1 text-red-500">
                  *
                </span>

              </Form.Label>

              <div className="relative">

                <Form.Control
                  type="email"
                  size="md"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                  }}
                  onBlur={() => setTouched(true)}
                  className={`rounded-sm text-sm shadow-none transition
                    ${
                      showError
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        : showSuccess
                        ? "border-green-500 focus:border-green-500 focus:ring-2 focus:ring-green-100"
                        : "border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    }`}
                  aria-invalid={showError}
                  aria-describedby={showError ? "email-error" : undefined}
                />

                {/* Error Icon */}
                {showError && (
                  <FaTimesCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
                )}

                {/* Success Icon */}
                {showSuccess && (
                  <FaCheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
                )}

              </div>

              {/* Email Error Message */}
              {showError && (
                <p
                  id="email-error"
                  className="mt-2 flex items-center gap-2 text-sm text-red-600"
                >
                  <FaTimesCircle className="shrink-0" />
                  {error}
                </p>
              )}

            </Form.Group>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              className="w-full"
            >
              Reset Password
            </Button>

          </Form>

          {/* Back to Login */}
          <div className="mt-4 text-center">

            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline"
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

