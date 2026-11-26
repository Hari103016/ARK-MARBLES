import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import "./Addresses.css";

const EMPTY_ADDRESS = {
  full_name: "",
  phone: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "India",
  address_type: "Home",
  is_default: false,
};

export default function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_ADDRESS);
  const [error, setError] = useState("");

  useEffect(() => {
    initializeAddresses();
  }, []);

  const initializeAddresses = async () => {
    setLoading(true);
    setError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setUser(null);
      setAddresses([]);
      setLoading(false);
      return;
    }

    setUser(user);
    await fetchAddresses(user.id);
    setLoading(false);
  };

  const fetchAddresses = async (userId) => {
    const { data, error } = await supabase
      .from("customer_addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      return;
    }

    setAddresses(data || []);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(EMPTY_ADDRESS);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (address) => {
    setEditingId(address.id);
    setFormData({
      full_name: address.full_name || "",
      phone: address.phone || "",
      address_line1: address.address_line1 || "",
      address_line2: address.address_line2 || "",
      city: address.city || "",
      state: address.state || "",
      postal_code: address.postal_code || "",
      country: address.country || "India",
      address_type: address.address_type || "Home",
      is_default: address.is_default || false,
    });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_ADDRESS);
    setError("");
  };

  const saveAddress = async (e) => {
    e.preventDefault();

    if (!user) {
      setError("Please login to save your address.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const shouldBeDefault =
        formData.is_default || addresses.length === 0;

      // Remove default status from other addresses when needed.
      if (shouldBeDefault) {
        const { error: resetError } = await supabase
          .from("customer_addresses")
          .update({ is_default: false })
          .eq("user_id", user.id);

        if (resetError) throw resetError;
      }

      const payload = {
        ...formData,
        is_default: shouldBeDefault,
        user_id: user.id,
      };

      if (editingId) {
        const { error: updateError } = await supabase
          .from("customer_addresses")
          .update(payload)
          .eq("id", editingId)
          .eq("user_id", user.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from("customer_addresses")
          .insert([payload]);

        if (insertError) throw insertError;
      }

      await fetchAddresses(user.id);
      closeForm();
    } catch (err) {
      setError(err.message || "Unable to save address.");
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    setError("");

    const addressToDelete = addresses.find(
      (address) => address.id === addressId
    );

    const { error: deleteError } = await supabase
      .from("customer_addresses")
      .delete()
      .eq("id", addressId)
      .eq("user_id", user.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    const remaining = addresses.filter(
      (address) => address.id !== addressId
    );

    // Automatically set a new default if the deleted address was default.
    if (addressToDelete?.is_default && remaining.length > 0) {
      const { error: defaultError } = await supabase
        .from("customer_addresses")
        .update({ is_default: true })
        .eq("id", remaining[0].id)
        .eq("user_id", user.id);

      if (defaultError) {
        setError(defaultError.message);
      }
    }

    await fetchAddresses(user.id);
  };

  const setDefaultAddress = async (addressId) => {
    setError("");

    const { error: resetError } = await supabase
      .from("customer_addresses")
      .update({ is_default: false })
      .eq("user_id", user.id);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    const { error: updateError } = await supabase
      .from("customer_addresses")
      .update({ is_default: true })
      .eq("id", addressId)
      .eq("user_id", user.id);

    if (updateError) {
      setError(updateError.message);
      await fetchAddresses(user.id);
      return;
    }

    await fetchAddresses(user.id);
  };

  if (loading) {
    return (
      <div className="addresses-page">
        <div className="addresses-loading">
          <div className="address-loader"></div>
          <p>Loading addresses...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="addresses-page">
        <div className="addresses-empty">
          <span className="address-icon">♧</span>
          <h2>Login Required</h2>
          <p>Please login to manage your saved addresses.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="addresses-page">
      <div className="addresses-header">
        <div>
          <p className="addresses-eyebrow">ACCOUNT SETTINGS</p>
          <h1>My Addresses</h1>
          <p className="addresses-subtitle">
            Manage your delivery addresses.
          </p>
        </div>

        <button className="add-address-btn" onClick={openAddForm}>
          <span>＋</span> Add New Address
        </button>
      </div>

      {error && !showForm && (
        <div className="address-error">{error}</div>
      )}

      {showForm && (
        <div className="address-form-card">
          <div className="address-form-header">
            <h2>{editingId ? "Edit Address" : "Add New Address"}</h2>
            <button
              type="button"
              className="address-close-btn"
              onClick={closeForm}
            >
              ✕
            </button>
          </div>

          {error && <div className="address-error">{error}</div>}

          <form onSubmit={saveAddress}>
            <div className="address-form-grid">
              <div className="address-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                />
              </div>

              <div className="address-field">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  pattern="[0-9+\-\s]{10,15}"
                  placeholder="Enter phone number"
                />
              </div>

              <div className="address-field full-width">
                <label>Address Line 1 *</label>
                <input
                  type="text"
                  name="address_line1"
                  value={formData.address_line1}
                  onChange={handleChange}
                  required
                  placeholder="House number, street, locality"
                />
              </div>

              <div className="address-field full-width">
                <label>Address Line 2</label>
                <input
                  type="text"
                  name="address_line2"
                  value={formData.address_line2}
                  onChange={handleChange}
                  placeholder="Landmark, apartment, etc."
                />
              </div>

              <div className="address-field">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="City"
                />
              </div>

              <div className="address-field">
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  placeholder="State"
                />
              </div>

              <div className="address-field">
                <label>Postal Code *</label>
                <input
                  type="text"
                  name="postal_code"
                  value={formData.postal_code}
                  onChange={handleChange}
                  required
                  placeholder="Postal code"
                />
              </div>

              <div className="address-field">
                <label>Country *</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="address-field">
                <label>Address Type</label>
                <select
                  name="address_type"
                  value={formData.address_type}
                  onChange={handleChange}
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="address-field full-width">
                <label className="address-default-checkbox">
                  <input
                    type="checkbox"
                    name="is_default"
                    checked={formData.is_default}
                    onChange={handleChange}
                  />
                  <span>Set as default address</span>
                </label>
              </div>
            </div>

            <div className="address-form-actions">
              <button
                type="button"
                className="address-cancel-btn"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="address-save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Address"
                  : "Save Address"}
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && addresses.length === 0 && (
        <div className="addresses-empty">
          <span className="address-icon">⌖</span>
          <h2>No Addresses Saved</h2>
          <p>Add an address for faster checkout.</p>
          <button className="add-address-btn" onClick={openAddForm}>
            ＋ Add Your First Address
          </button>
        </div>
      )}

      {addresses.length > 0 && (
        <div className="addresses-grid">
          {addresses.map((address) => (
            <div
              className={`address-card ${
                address.is_default ? "default-address" : ""
              }`}
              key={address.id}
            >
              <div className="address-card-top">
                <div className="address-type">
                  <span className="address-type-icon">
                    {address.address_type === "Work" ? "▤" : "⌂"}
                  </span>
                  <span>{address.address_type || "Home"}</span>
                </div>

                {address.is_default && (
                  <span className="default-badge">DEFAULT</span>
                )}
              </div>

              <h3>{address.full_name}</h3>

              <p className="address-phone">{address.phone}</p>

              <div className="address-location">
                <p>{address.address_line1}</p>
                {address.address_line2 && (
                  <p>{address.address_line2}</p>
                )}
                <p>
                  {address.city}, {address.state}
                </p>
                <p>
                  {address.postal_code}, {address.country}
                </p>
              </div>

              <div className="address-card-actions">
                <button
                  className="address-edit-btn"
                  onClick={() => openEditForm(address)}
                >
                  Edit
                </button>

                <button
                  className="address-delete-btn"
                  onClick={() => deleteAddress(address.id)}
                >
                  Delete
                </button>

                {!address.is_default && (
                  <button
                    className="address-default-btn"
                    onClick={() => setDefaultAddress(address.id)}
                  >
                    Set Default
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}