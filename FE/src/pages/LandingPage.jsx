import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import '../styles/landingBottom.css';

export default function LandingPage() {
  return (
    <>
      <Navbar variant="landing" />

      <main>
        {/* ================= ORIGINAL PHOTO HERO ================= */}
        <section className="hero">
          <div className="hero-container">
            <div className="hero-content">
              <div className="eyebrow">
                <span className="eyebrow-dot"></span>
                SMART ACADEMIC REVIEW
              </div>

              <h1>
                Make every submission <span>count.</span>
              </h1>

              <p className="hero-description">
                VeriText helps educators review student submissions faster by
                highlighting meaningful similarities and patterns across
                assignments.
              </p>

              <div className="hero-buttons">
                <Link to="/student-login" className="primary-btn">
                  Student Portal <span>→</span>
                </Link>

                <Link to="/login" className="secondary-btn">
                  Instructor Login
                </Link>
              </div>

              <div className="hero-trust">
                <div className="trust-item">
                  <span className="trust-icon">✓</span>
                  Fast analysis
                </div>

                <div className="trust-item">
                  <span className="trust-icon">✓</span>
                  Clear results
                </div>

                <div className="trust-item">
                  <span className="trust-icon">✓</span>
                  Responsible review
                </div>
              </div>
            </div>

            <div className="hero-image-wrapper">
              <div className="image-card">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=85"
                  alt="Students working together"
                  className="hero-image"
                />
              </div>

              <div className="review-float review-float-similarity">
                <div className="similarity-ring">
                  <span>14%</span>
                </div>
                <div>
                  <strong>Similarity</strong>
                  <span>Low match detected</span>
                </div>
              </div>

              <div className="review-float review-float-pattern">
                <div className="review-float-icon review-float-icon-blue">↯</div>
                <div>
                  <strong>Pattern Found</strong>
                  <span>Citation cluster match</span>
                </div>
              </div>

              <div className="review-float review-float-clear">
                <div className="review-float-icon review-float-icon-green">✓</div>
                <div>
                  <strong>Review Clear.</strong>
                  <span>Transparent results.</span>
                </div>
              </div>

              <div className="review-float review-float-warning">
                <div className="review-float-icon review-float-icon-red">▲</div>
                <div>
                  <strong>Similarity detected</strong>
                  <span>Review recommended</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= TRUST BAR ================= */}
        <section className="trust-bar">
          <p>
            Designed to support fair, transparent and responsible academic
            evaluation.
          </p>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section className="section" id="how-it-works">
          <div className="section-container">
            <div className="section-header">
              <span className="section-tag">OUR PROCESS</span>
              <h2>From submission to review.</h2>
              <p>
                A straightforward workflow that helps instructors understand
                similarities without unnecessary complexity.
              </p>
            </div>

            <div className="steps">
              <div className="step">
                <div className="step-number">01</div>
                <h3>Submit</h3>
                <p>
                  Students upload their assignments through the secure student
                  portal.
                </p>
              </div>

              <div className="step">
                <div className="step-number">02</div>
                <h3>Process</h3>
                <p>
                  VeriText breaks the submitted text into meaningful patterns.
                </p>
              </div>

              <div className="step">
                <div className="step-number">03</div>
                <h3>Compare</h3>
                <p>
                  Submissions are compared to identify potentially shared
                  content.
                </p>
              </div>

              <div className="step">
                <div className="step-number">04</div>
                <h3>Review</h3>
                <p>
                  Instructors examine the results and decide whether further
                  review is necessary.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= FEATURES + CTA + FOOTER ================= */}
        <div className="vt-l-bottom-wrap">
          <section className="vt-l-section" id="features">
            <div className="vt-l-container">
              <div className="vt-l-sec-head">
                <span className="vt-l-sec-tag">WHAT WE OFFER</span>
                <h2>Built for real classroom submissions.</h2>
                <p>
                  Every score is backed by transparent metrics so instructors
                  make informed, fair decisions.
                </p>
              </div>

              <div className="vt-l-features">
                <div className="vt-l-feature">
                  <div className="vt-l-feature-icon">⌁</div>
                  <h3>Text Pattern Analysis</h3>
                  <p>
                    Normalizes phrasing and compares 3-word n-gram overlaps to
                    surface copied passages in essays and short answers.
                  </p>
                </div>

                <div className="vt-l-feature">
                  <div className="vt-l-feature-icon">{'</>'}</div>
                  <h3>Code Token Matching</h3>
                  <p>
                    Breaks source code into token sequences, keywords,
                    variables, operators, literals, and comments—catching renamed
                    variables.
                  </p>
                </div>

                <div className="vt-l-feature">
                  <div className="vt-l-feature-icon">▦</div>
                  <h3>Unified Analytics</h3>
                  <p>
                    Manage assignments, adjust similarity thresholds live, and
                    compare student answers side-by-side in one dashboard.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="vt-l-cta-section" id="about">
            <div className="vt-l-cta-card">
              <div className="vt-l-cta-copy">
                <span className="vt-l-cta-tag">ABOUT VERITEXT</span>
                <h2>Technology that supports academic integrity.</h2>
                <p>
                  Instead of replacing instructor judgment, VeriText gives
                  educators clear, question-level similarity evidence for a
                  fairer and faster review process.
                </p>
              </div>

              <div className="vt-l-cta-buttons">
                <Link to="/signup" className="vt-l-btn-white">
                  Create Instructor Account →
                </Link>
                <Link to="/student-login" className="vt-l-btn-outline-light">
                  Student Login
                </Link>
              </div>
            </div>
          </section>

          <footer className="vt-l-footer">
            <div className="vt-l-footer-inner">
              <Link to="/" className="vt-l-brand">
                <span className="vt-l-brand-mark">✓</span>
                <span>
                  Veri<span className="vt-l-brand-accent">Text</span>
                </span>
              </Link>

              <p className="vt-l-footer-note">
                Making academic review clearer, faster, and more transparent.
              </p>

              <span className="vt-l-footer-note">
                © 2026 VeriText. All rights reserved.
              </span>
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
