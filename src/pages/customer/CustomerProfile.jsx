
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Globe,
  Lock,
  Eye,
  EyeOff,
  Save,
  ShieldCheck,
  LogOut,
  Gem,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import "./CustomerProfile.css";

const CustomerProfile = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [user, setUser] = useState(null);

  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    preferred_language: "English",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const currentUser = authData?.user;

      if (!currentUser) {
        navigate("/login");
        return;
      }

      setUser(currentUser);

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (error) throw error;

      setProfile({
        full_name: data?.full_name || "",
        email: currentUser.email || "",
        phone: data?.phone || "",
        date_of_birth: data?.date_of_birth || "",
        gender: data?.gender || "",
        preferred_language: data?.preferred_language || "English",
      });
    } catch (error) {
      console.error("Profile fetch error:", error);

      setMessage({
        type: "error",
        text: error.message || "Unable to load profile.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!user) return;

    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const profileData = {
        id: user.id,
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim(),
        date_of_birth: profile.date_of_birth || null,
        gender: profile.gender || null,
        preferred_language: profile.preferred_language,
      };

      const { error } = await supabase
        .from("profiles")
        .upsert(profileData, { onConflict: "id" });

      if (error) throw error;

      setMessage({
        type: "success",
        text: "Profile updated successfully!",
      });
    } catch (error) {
      console.error("Profile update error:", error);

      setMessage({
        type: "error",
        text: error.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const togglePassword = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    setMessage({ type: "", text: "" });

    const { currentPassword, newPassword, confirmPassword } = passwords;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (newPassword.length < 8) {
      setMessage({
        type: "error",
        text: "New password must contain at least 8 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    if (currentPassword === newPassword) {
      setMessage({
        type: "error",
        text: "New password must be different from your current password.",
      });
      return;
    }

    setPasswordLoading(true);

    try {
      const { error: verifyError } =
        await supabase.auth.signInWithPassword({
          email: user.email,
          password: currentPassword,
        });

      if (verifyError) {
        throw new Error("Current password is incorrect.");
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setMessage({
        type: "success",
        text: "Password updated successfully!",
      });
    } catch (error) {
      console.error("Password update error:", error);

      setMessage({
        type: "error",
        text: error.message || "Unable to update password.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      navigate("/login");
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to sign out.",
      });
    }
  };

  if (loading) {
    return (
      <div className="cp-loading">
        <div className="cp-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="cp-page">
      {/* HEADING */}

      <div className="cp-heading">
        <span className="cp-eyebrow">YOUR ACCOUNT</span>
        <h2>Account Settings</h2>
        <p>Manage your personal information and account security.</p>
      </div>

      {/* MESSAGE */}

      {message.text && (
        <div className={`cp-message ${message.type}`} role="alert">
          {message.text}
        </div>
      )}

      {/* PERSONAL INFORMATION */}

      <section className="cp-card">
        <div className="cp-card-header">
          <div>
            <span className="cp-eyebrow">MY PROFILE</span>
            <h3>Personal Information</h3>
            <p>
              Update your details for a smoother shopping experience.
            </p>
          </div>

          <div className="cp-icon-box">
            <Gem size={21} />
          </div>
        </div>

        <form onSubmit={handleSaveProfile}>
          <div className="cp-grid">
            <div className="cp-field">
              <label htmlFor="cp-full-name">Full Name</label>

              <div className="cp-input">
                <User size={17} />

                <input
                  id="cp-full-name"
                  type="text"
                  name="full_name"
                  value={profile.full_name}
                  onChange={handleProfileChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </div>

            <div className="cp-field">
              <label htmlFor="cp-email">Email Address</label>

              <div className="cp-input cp-disabled">
                <Mail size={17} />

                <input
                  id="cp-email"
                  type="email"
                  value={profile.email}
                  disabled
                />
              </div>

              <small>Email cannot be changed here.</small>
            </div>

            <div className="cp-field">
              <label htmlFor="cp-phone">Phone Number</label>

              <div className="cp-input">
                <Phone size={17} />

                <input
                  id="cp-phone"
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleProfileChange}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div className="cp-field">
              <label htmlFor="cp-dob">Date of Birth</label>

              <div className="cp-input">
                <Calendar size={17} />

                <input
                  id="cp-dob"
                  type="date"
                  name="date_of_birth"
                  value={profile.date_of_birth}
                  onChange={handleProfileChange}
                />
              </div>
            </div>

            <div className="cp-field">
              <label htmlFor="cp-gender">Gender</label>

              <div className="cp-input">
                <User size={17} />

                <select
                  id="cp-gender"
                  name="gender"
                  value={profile.gender}
                  onChange={handleProfileChange}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">
                    Prefer not to say
                  </option>
                </select>
              </div>
            </div>

            <div className="cp-field">
              <label htmlFor="cp-language">Preferred Language</label>

              <div className="cp-input">
                <Globe size={17} />

                <select
                  id="cp-language"
                  name="preferred_language"
                  value={profile.preferred_language}
                  onChange={handleProfileChange}
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Malayalam">Malayalam</option>
                </select>
              </div>
            </div>
          </div>

          <div className="cp-action">
            <button
              type="submit"
              className="cp-primary-btn"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {/* PASSWORD */}

      <section className="cp-card">
        <div className="cp-card-header">
          <div>
            <span className="cp-eyebrow">ACCOUNT SECURITY</span>
            <h3>Change Password</h3>
            <p>Update your password to keep your account secure.</p>
          </div>

          <div className="cp-icon-box">
            <Lock size={21} />
          </div>
        </div>

        <form onSubmit={handleUpdatePassword}>
          <div className="cp-grid">
            <div className="cp-field">
              <label htmlFor="cp-current-password">
                Current Password
              </label>

              <div className="cp-input cp-password">
                <Lock size={17} />

                <input
                  id="cp-current-password"
                  type={showPassword.current ? "text" : "password"}
                  name="currentPassword"
                  value={passwords.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                />

                <button
                  type="button"
                  className="cp-toggle"
                  onClick={() => togglePassword("current")}
                >
                  {showPassword.current ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            <div className="cp-field">
              <label htmlFor="cp-new-password">New Password</label>

              <div className="cp-input cp-password">
                <Lock size={17} />

                <input
                  id="cp-new-password"
                  type={showPassword.new ? "text" : "password"}
                  name="newPassword"
                  value={passwords.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Minimum 8 characters"
                />

                <button
                  type="button"
                  className="cp-toggle"
                  onClick={() => togglePassword("new")}
                >
                  {showPassword.new ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            <div className="cp-field">
              <label htmlFor="cp-confirm-password">
                Confirm New Password
              </label>

              <div className="cp-input cp-password">
                <Lock size={17} />

                <input
                  id="cp-confirm-password"
                  type={showPassword.confirm ? "text" : "password"}
                  name="confirmPassword"
                  value={passwords.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                />

                <button
                  type="button"
                  className="cp-toggle"
                  onClick={() => togglePassword("confirm")}
                >
                  {showPassword.confirm ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="cp-action">
            <button
              type="submit"
              className="cp-primary-btn"
              disabled={passwordLoading}
            >
              <Lock size={17} />
              {passwordLoading ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>

        {/* SIGN OUT */}

        <div className="cp-signout">
          <div>
            <h4>Sign Out</h4>
            <p>Sign out of your ARK MARBLES account on this device.</p>
          </div>

          <button
            type="button"
            className="cp-signout-btn"
            onClick={handleSignOut}
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </section>

      {/* SECURITY NOTE */}

      <div className="cp-security-note">
        <ShieldCheck size={21} />

        <div>
          <h4>Your Account Security</h4>
          <p>
            Your profile details and authentication are managed
            securely through Supabase.
          </p>
        </div>
      </div>

      {/* FOOTER */}

      <div className="cp-footer">
        <span></span>
        <p>© 2026 ARK MARBLES. Crafted for timeless spaces.</p>
        <span></span>
      </div>
    </div>
  );
};

export default CustomerProfile;
