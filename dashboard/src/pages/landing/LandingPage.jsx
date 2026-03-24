import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./LandingPage.css";

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="landing-wrapper">
      {/* Navigation */}
      <nav className="landing-navbar">
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <h2>Zerodha</h2>
          </Link>
          <div className="nav-links">
            <Link to="#about">About</Link>
            <Link to="#products">Products</Link>
            <Link to="#pricing">Pricing</Link>
            <Link to="#support">Support</Link>
            {isAuthenticated ? (
              <button onClick={() => navigate("/dashboard")} className="nav-btn">
                Dashboard
              </button>
            ) : (
              <Link to="/login" className="nav-btn">
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Invest in everything</h1>
          <p>
            Online platform to invest in stocks, derivatives, mutual funds, and more
          </p>
          <div className="hero-buttons">
            {!isAuthenticated ? (
              <>
                <Link to="/signup" className="btn btn-primary">
                  Sign up for free
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  Login
                </Link>
              </>
            ) : (
              <Link to="/dashboard" className="btn btn-primary">
                Go to Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="features-container">
          <h2>Why Zerodha?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>Low fees</h3>
              <p>Our fees are the lowest in the industry. Trade with confidence.</p>
            </div>
            <div className="feature-card">
              <h3>Advanced trading</h3>
              <p>Industry-leading technology and tools for modern traders.</p>
            </div>
            <div className="feature-card">
              <h3>24x7 Support</h3>
              <p>We're here to help whenever you need us.</p>
            </div>
            <div className="feature-card">
              <h3>Education</h3>
              <p>Learn investing and trading from expert instructors.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="pricing">
        <div className="pricing-container">
          <h2>Simple & Transparent Pricing</h2>
          <div className="pricing-grid">
            <div className="pricing-card">
              <h3>Equity</h3>
              <p className="price">₹0</p>
              <p className="subtitle">per order</p>
              <ul>
                <li>✓ NSE, BSE, NCDEX</li>
                <li>✓ Intraday & Delivery</li>
                <li>✓ All order types</li>
              </ul>
            </div>
            <div className="pricing-card featured">
              <h3>Derivatives</h3>
              <p className="price">₹20</p>
              <p className="subtitle">per order</p>
              <ul>
                <li>✓ Futures & Options</li>
                <li>✓ Currency futures</li>
                <li>✓ Advanced charting</li>
              </ul>
            </div>
            <div className="pricing-card">
              <h3>Mutual Funds</h3>
              <p className="price">Nil</p>
              <p className="subtitle">Direct plans</p>
              <ul>
                <li>✓ 0% commission</li>
                <li>✓ Direct investment</li>
                <li>✓ Zero fees</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="#about">About Us</a></li>
              <li><a href="#careers">Careers</a></li>
              <li><a href="#press">Press</a></li>
            </ul>
          </div>
          <div>
            <h4>Support</h4>
            <ul>
              <li><a href="#contact">Contact</a></li>
              <li><a href="#faq">FAQ</a></li>
              <li><a href="#support">Support</a></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><a href="#privacy">Privacy</a></li>
              <li><a href="#terms">Terms</a></li>
              <li><a href="#disclosure">Disclosure</a></li>
            </ul>
          </div>
          <div>
            <h4>Community</h4>
            <ul>
              <li><a href="#blog">Blog</a></li>
              <li><a href="#forum">Forum</a></li>
              <li><a href="#events">Events</a></li>
            </ul>
          </div>
        </div>
        <hr />
        <p className="footer-bottom">
          © 2024 Zerodha Clone. Educational purpose only.
        </p>
      </footer>
    </div>
  );
}
