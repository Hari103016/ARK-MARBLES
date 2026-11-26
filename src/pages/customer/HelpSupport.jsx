
import React from "react";
import { Headset, MessageCircle, HelpCircle } from "lucide-react";
import "./HelpSupport.css";

const HelpSupport = () => {
  return (
    <div className="am-help">
      <div className="am-help-header">
        <span className="am-help-eyebrow">CUSTOMER CARE</span>
        <h2>Help & Support</h2>
        <p>We're here to help you with your ARK MARBLES experience.</p>
      </div>

      <div className="am-help-card">
        <div className="am-help-icon">
          <Headset size={28} />
        </div>

        <h3>How Can We Help?</h3>
        <p>
          Have questions about products, orders, delivery or your account?
          We are here to assist you.
        </p>
      </div>

      <div className="am-help-options">
        <div className="am-help-option">
          <MessageCircle size={23} />
          <div>
            <h4>Customer Support</h4>
            <p>Contact our support team for assistance.</p>
          </div>
        </div>

        <div className="am-help-option">
          <HelpCircle size={23} />
          <div>
            <h4>Frequently Asked Questions</h4>
            <p>Find answers to common questions about shopping.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;
