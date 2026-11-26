
import React from "react";
import { FileText } from "lucide-react";
import "./TermsConditions.css";

const TermsConditions = () => {
  return (
    <div className="am-terms">
      <div className="am-terms-header">
        <span className="am-terms-eyebrow">LEGAL</span>
        <h2>Terms & Conditions</h2>
        <p>Please review the terms for using ARK MARBLES.</p>
      </div>

      <div className="am-terms-card">
        <div className="am-terms-icon">
          <FileText size={28} />
        </div>

        <h3>Website Terms of Use</h3>

        <p>
          By accessing or using the ARK MARBLES website,
          you agree to comply with the terms and conditions
          applicable to your use of our website and services.
        </p>
      </div>

      <div className="am-terms-content">
        <section>
          <h3>1. Website Usage</h3>
          <p>
            You agree to use our website for lawful purposes
            and not to misuse its features or services.
          </p>
        </section>

        <section>
          <h3>2. Account Responsibility</h3>
          <p>
            You are responsible for maintaining the
            confidentiality of your account credentials
            and for activities carried out through your account.
          </p>
        </section>

        <section>
          <h3>3. Products and Pricing</h3>
          <p>
            Product descriptions, availability and prices
            may change. We strive to display accurate
            product information on our website.
          </p>
        </section>

        <section>
          <h3>4. Orders and Payments</h3>
          <p>
            Orders are subject to confirmation, product
            availability and applicable payment requirements.
          </p>
        </section>

        <section>
          <h3>5. Returns and Refunds</h3>
          <p>
            Returns, cancellations and refunds are governed
            by the applicable return and refund policy
            published on our website.
          </p>
        </section>

        <section>
          <h3>6. Changes to Terms</h3>
          <p>
            We may revise these terms from time to time.
            Updated terms will be published on our website.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsConditions;
