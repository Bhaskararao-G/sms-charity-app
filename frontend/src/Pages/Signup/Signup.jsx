import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Signup.css";
import { FaEyeSlash, FaRegEye } from "react-icons/fa";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [terms, setTerms] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSignup = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    if (!terms) {
      alert("Please accept Terms and Conditions");
      return;
    }

    console.log({
      ...formData,
      terms,
    });

    // Connect your signup API here
    alert("Signup button clicked!");
  };

  return (
    <div className="signup-container container-fluid min-vh-100 d-flex justify-content-center align-items-center">
      <div className="signup-card card border-0 shadow-lg">
        <div className="card-body py-4">
          {/* Header */}
          <div className="text-center mb-3">
            <h4 className="signup-title">Create Account</h4>
          </div>

          <form onSubmit={handleSignup}>
            {/* Full Name */}
            <div className="mb-3">
              <label className="signup-label">Full Name</label>

              <input
                type="text"
                name="fullName"
                className="form-control form-control-sm signup-input"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            {/* Email */}
            <div className="mb-3">
              <label className="signup-label">
                Email Address <span className="text-red-500">*</span>
              </label>

              <input
                type="email"
                name="email"
                className="form-control form-control-sm signup-input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* Mobile */}
            {/* <div className="mb-3">
              <label className="signup-label">
                Mobile Number 
              </label>

              <input
                type="tel"
                name="mobile"
                className="form-control form-control-sm signup-input"
                placeholder="Enter your mobile number"
                value={formData.mobile}
                onChange={handleChange}
                pattern="[0-9]{10}"
                maxLength={10}
                required
              />
            </div> */}

            {/* Password */}
            <div className="mb-3">
              <label className="signup-label">
                Password<span className="text-red-500">*</span>
              </label>

              <div className="input-group input-group-sm">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="form-control signup-input"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="password-eye absolute right-1.5 top-2"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaRegEye /> : <FaEyeSlash />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="mb-8">
              <label className="signup-label">
                Confirm Password<span className="text-red-500">*</span>
              </label>

              <div className="input-group input-group-sm">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  className="form-control signup-input"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-eye absolute right-1.5 top-2"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <FaRegEye /> : <FaEyeSlash />}
                </button>
              </div>
            </div>

            {/* Terms */}
            {/* <div className="form-check mb-3 flex items-center gap-2">
              <input
                type="checkbox"
                className="form-check-input signup-checkbox"
                id="terms"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
              />

              <label className="form-check-label terms-label" htmlFor="terms">
                I agree to the Terms and Conditions
              </label>
            </div> */}

            {/* Signup Button */}
            <button type="submit" className="btn signup-btn w-100">
              Create Account
            </button>
          </form>

          {/* Login Link */}
          <div className="text-center mt-3">
            <p className="signup-footer">
              Already have an account?
              <Link to="/" className="signup-login-link">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
