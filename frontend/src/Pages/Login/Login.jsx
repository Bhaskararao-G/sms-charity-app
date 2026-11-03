import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaEyeSlash, FaRegEye } from "react-icons/fa";
import "./Login.css";
import Button from "../../Components/Button/Button";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Please enter email and password");
      return;
    }

    console.log({
      email,
      password,
      remember,
    });

    alert("Login button clicked!");
  };

  return (
    <div className="login-container container-fluid min-vh-100 d-flex justify-content-center align-items-center">
      <div className="login-card card border-0 shadow-lg">
        <div className="card-body">
          {/* Login Header */}
          <div className="text-center mb-4">
            <div className="login-icon mb-2">
              <i className="bi bi-person-circle"></i>
            </div>

            <h4 className="login-title">Login</h4>
          </div>

          <form onSubmit={handleLogin}>
            {/* Email */}
            <div className="mb-3">
              <label className="form-label login-label">
                Email Address<span className="required-star">*</span>
              </label>

              <input
                type="email"
                className="form-control form-control-sm login-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="mb-8">
              <label className="form-label login-label">
                Password<span className="text-red-500">*</span>
              </label>

              <div className="password-wrapper relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control form-control-sm login-input"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            {/* Remember Me */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              {/* <div className="d-flex align-items-center gap-2">
                <input
                  type="checkbox"
                  className="login-checkbox"
                  id="remember"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />

                <label
                  className="remember-label"
                  htmlFor="remember"
                >
                  Remember me
                </label>
              </div> */}

              <Link to="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </div>

            {/* Login Button */}
            <button type="submit" className="btn login-btn w-100">
              Login
            </button>
           
          </form>

          {/* Signup Link */}
          <div className="text-center mt-4">
            <p className="signup-text">
              Don't have an account?{" "}
              <Link to="/signup" className="signup-link">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
