import React from "react";
import '../../containers/CookiePolicy/CookiePolicy.css';

const CookiePolicy = () => {
  return (
    <div className="cookie-policy-container">
      <div className="cookie-policy-card">
        <h1>Cookie Policy for Eventdia</h1>

        <p className="policy-meta">
          <strong>Last updated:</strong> 23/Jan/2026 <br />
          <strong>Effective as of:</strong> 23/Jan/2026
        </p>

        <p>
          This Cookie Policy explains how <strong>Eventdia</strong> (“we”, “us”,
          “our”) uses cookies and similar tracking technologies on our website{" "}
          <a href="https://eventdia.in/" target="_blank" rel="noreferrer">
            https://eventdia.in/
          </a>{" "}
          (“Website”) and related services. This policy should be read together
          with our Privacy Policy.
        </p>

        <h2>1. What Are Cookies?</h2>
        <p>
          Cookies are small text files placed on your computer, mobile device, or
          other device by websites you visit. Cookies are widely used to make
          websites work more efficiently and to provide information to site
          owners about how visitors use the Website.
        </p>

        <h2>2. How We Use Cookies</h2>
        <ul>
          <li>
            <strong>Essential Cookies:</strong> Necessary for core website
            functionality such as page navigation, session management, and
            secure access.
          </li>
          <li>
            <strong>Functional Cookies:</strong> Remember preferences like
            language and display settings.
          </li>
          <li>
            <strong>Analytics / Performance Cookies:</strong> Help us understand
            how users interact with the Website to improve performance.
          </li>
          <li>
            <strong>Marketing / Advertising Cookies:</strong> Used to deliver
            relevant event promotions and measure campaign effectiveness.
          </li>
        </ul>

        <h2>3. First-Party vs. Third-Party Cookies</h2>
        <p>
          <strong>First-Party Cookies</strong> are set directly by Eventdia to
          support essential functionality.
        </p>
        <p>
          <strong>Third-Party Cookies</strong> are set by services we integrate
          with (e.g., analytics tools, social media platforms, advertising
          networks).
        </p>
        <p>
          We may use third-party services such as Google Analytics that collect
          data on an aggregated and anonymous basis.
        </p>

        <h2>4. Cookie Consent and Your Choices</h2>
        <p>When you first visit our Website, you can:</p>
        <ul>
          <li>Accept all cookies</li>
          <li>Reject non-essential cookies</li>
          <li>Customize cookie preferences</li>
        </ul>
        <p>
          You can change your preferences anytime via the{" "}
          <strong>“Cookie Settings”</strong> link in the footer or through your
          browser settings.
        </p>

        <h2>5. How Long Cookies Last</h2>
        <ul>
          <li>
            <strong>Session Cookies:</strong> Deleted when you close your browser
          </li>
          <li>
            <strong>Persistent Cookies:</strong> Stored until expiry or manual
            deletion
          </li>
        </ul>

        <h2>6. Your Rights and Consent</h2>
        <p>
          By continuing to use our Website, you consent to the use of cookies as
          described in this policy unless you disable non-essential cookies.
          Consent can be withdrawn at any time.
        </p>

        <h2>7. Changes to This Policy</h2>
        <p>
          We may update this Cookie Policy to reflect legal, technical, or
          operational changes. The “Last updated” date shows the most recent
          revision.
        </p>

        <h2>8. Contact Us</h2>
        <p>
          If you have questions about this Cookie Policy, contact us at:
          <br />
          <strong>Email:</strong>{" "}
          <a href="mailto:support@eventdia.in">support@eventdia.in</a>
        </p>
      </div>
    </div>
  );
};

export default CookiePolicy;
