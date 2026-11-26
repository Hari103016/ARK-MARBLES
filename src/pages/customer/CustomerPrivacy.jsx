
import React from "react";
import { ShieldCheck } from "lucide-react";
import "./PrivacyPolicy.css";

const PrivacyPolicy = () => {
  return (
    <div className="am-privacy">
      <div className="am-privacy-header">
        <span className="am-privacy-eyebrow">LEGAL</span>
        <h2>Privacy Policy</h2>
        <p>Learn how your information is handled.</p>
      </div>

      <div className="am-privacy-card">
        <div className="am-privacy-icon">
          <ShieldCheck size={28} />
        </div>

        <h3>Your Privacy Matters</h3>

        <p>
          ARK MARBLES respects your privacy. This page explains
          the categories of information that may be collected
          when you use our website and how that information
          may be used.
        </p>
      </div>

      <div className="am-privacy-content">
        <section>
          <h3>1. Information We Collect</h3>
          <p>
            Information you provide when creating an account,
            placing an order or interacting with our website,
            such as contact and account information.
          </p>
        </section>

        <section>
          <h3>2. How Information Is Used</h3>
          <p>
            Information may be used to manage accounts,
            process orders, provide customer support and
            improve our website and services.
          </p>
        </section>

        <section>
          <h3>3. Information Protection</h3>
          <p>
            We take reasonable measures to protect the
            information associated with your account.
          </p>
        </section>

        <section>
          <h3>4. Third-Party Services</h3>
          <p>
            Certain website services may rely on third-party
            providers to support website functionality,
            payment processing or other operations.
          </p>
        </section>

        <section>
          <h3>5. Your Privacy</h3>
          <p>
            You may contact us regarding your account
            information or privacy-related concerns.
          </p>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
