
import React from "react";
import { Bell } from "lucide-react";
import "./Notifications.css";

const Notifications = () => {
  return (
    <div className="am-notifications">
      <div className="am-notifications-header">
        <span className="am-notifications-eyebrow">ACCOUNT</span>
        <h2>Notifications</h2>
        <p>Stay updated with your ARK MARBLES account.</p>
      </div>

      <div className="am-notifications-card">
        <div className="am-notifications-icon">
          <Bell size={28} />
        </div>

        <h3>No Notifications Yet</h3>
        <p>
          When there are updates about your orders or account,
          they will appear here.
        </p>
      </div>
    </div>
  );
};

export default Notifications;
