
import React from "react";
import { Gem, Target, Heart } from "lucide-react";
import "./AboutUs.css";

const AboutUs = () => {
  return (
    <div className="am-about">
      <div className="am-about-header">
        <span className="am-about-eyebrow">OUR STORY</span>
        <h2>About ARK MARBLES</h2>
        <p>Discover who we are and what inspires us.</p>
      </div>

      <div className="am-about-card">
        <div className="am-about-icon">
          <Gem size={30} />
        </div>

        <h3>Elegance. Quality. Timeless Design.</h3>

        <p>
          ARK MARBLES is dedicated to bringing elegance and
          quality to spaces through thoughtfully selected
          products and a commitment to customer satisfaction.
        </p>
      </div>

      <div className="am-about-sections">
        <div className="am-about-item">
          <Target size={25} />
          <h4>Our Mission</h4>
          <p>
            To provide quality products and a seamless shopping
            experience that customers can trust.
          </p>
        </div>

        <div className="am-about-item">
          <Heart size={25} />
          <h4>Our Values</h4>
          <p>
            Quality, trust, customer satisfaction and thoughtful
            design are at the heart of our approach.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
