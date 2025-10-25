import React, { useState, useEffect } from 'react';

const DeliveryAddressForm = ({ value, onChange }) => {
  // value may be null (caller might pass null). Coerce to object to avoid reading properties of null.
  const initial = value || {};
  const [name, setName] = useState(initial.name || '');
  const [phone, setPhone] = useState(initial.phone || '');
  const [address, setAddress] = useState(initial.address || '');
  const [errors, setErrors] = useState({});

  // Sync with parent value changes
  useEffect(() => {
    if (value) {
      setName(value.name || '');
      setPhone(value.phone || '');
      setAddress(value.address || '');
    }
  }, [value]);

  // Validate and notify parent of changes
  useEffect(() => {
    const newErrors = {};
    if (name && name.length < 2) newErrors.name = 'Name must be at least 2 characters';
    if (phone && !/^\d{10}$/.test(phone.replace(/\D/g, ''))) newErrors.phone = 'Please enter a valid 10-digit phone number';
    if (address && address.length < 5) newErrors.address = 'Please enter a complete address';
    setErrors(newErrors);

    try {
      onChange && onChange({ name, phone, address });
    } catch (err) {
      console.error('DeliveryAddressForm onChange error:', err);
    }
  }, [name, phone, address, onChange]);

  // Allow parent to signal an "empty required fields" error
  const isEmptyError = !!(value && value._error && value._error.empty);

  return (
    <div className="delivery-address-form mb-6">
      <div className="card shadow">
        <div className="card-body">
          <h3 className="card-title">Delivery Address</h3>
          <p className="text-sm text-muted mt-2">All fields are required for delivery</p>

          {isEmptyError && (
            <div className="alert alert-error mt-2">
              <span>Please fill in all required fields before proceeding to checkout.</span>
            </div>
          )}

          <div className="grid gap-075">
            <label className="form-control">
              <div className="label">
                <span className="label-text">Full Name <span className="text-error">*</span></span>
              </div>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className={`input ${errors.name || (isEmptyError && !name) ? 'input-error' : ''}`}
              />
              {errors.name && <div className="text-xs text-error mt-2">{errors.name}</div>}
            </label>

            <label className="form-control">
              <div className="label">
                <span className="label-text">Phone Number <span className="text-error">*</span></span>
              </div>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                className={`input ${errors.phone || (isEmptyError && !phone) ? 'input-error' : ''}`}
              />
              {errors.phone && <div className="text-xs text-error mt-2">{errors.phone}</div>}
            </label>

            <label className="form-control">
              <div className="label">
                <span className="label-text">Delivery Address <span className="text-error">*</span></span>
              </div>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your complete delivery address"
                rows={3}
                className={`textarea ${errors.address || (isEmptyError && !address) ? 'textarea-error' : ''}`}
              />
              {errors.address && <div className="text-xs text-error mt-2">{errors.address}</div>}
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryAddressForm;
