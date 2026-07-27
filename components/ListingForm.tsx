'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Poor'];

type Status = { type: 'success' | 'error'; message: string };

export default function ListingForm() {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    try {
      const res = await fetch('/api/submit-listing', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      formEl.reset();
      setPhotoPreview(null);
      setSubmitted(true);
    } catch (err) {
      setStatus({ type: 'error', message: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="confirmation-card">
        <h1>Form Submitted</h1>
        <p className="subtitle">Your response has been recorded</p>
        <button type="button" onClick={() => setSubmitted(false)}>
          Make another listing
        </button>
      </div>
    );
  }

  return (
    <form className="listing-form" onSubmit={handleSubmit}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ebay-logo.svg" alt="eBay" className="brand-logo" />
      <h1>List an item for sale</h1>
      <p className="subtitle">Fill in the details below to submit your listing.</p>

      <label htmlFor="photo">Product photo</label>
      <div className={`upload-box${photoPreview ? ' has-image' : ''}`}>
        <input
          type="file"
          id="photo"
          name="field-0"
          accept="image/*"
          required
          onChange={handlePhotoChange}
        />
        {photoPreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoPreview} alt="Selected product preview" />
        ) : (
          <div className="upload-text">Tap to choose a photo</div>
        )}
      </div>

      <label htmlFor="name">Your name</label>
      <input type="text" id="name" name="field-1" placeholder="Full name" required />

      <label htmlFor="email">Your email</label>
      <input type="email" id="email" name="field-2" placeholder="you@example.com" required />

      <label htmlFor="condition">Item condition</label>
      <select id="condition" name="field-3" defaultValue="" required>
        <option value="" disabled>
          Select condition
        </option>
        {CONDITIONS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <label htmlFor="weight">Item weight (lbs)</label>
      <input type="number" id="weight" name="field-5" min="0" step="0.1" placeholder="e.g. 2.5" />

      <fieldset>
        <label>Delivery</label>
        <div className="radio-row">
          <label className="radio-option">
            <input type="radio" name="field-4" value="Ship" defaultChecked />
            Shipping
          </label>
          <label className="radio-option">
            <input type="radio" name="field-4" value="Local Pickup" />
            Local pickup
          </label>
        </div>
      </fieldset>

      <button type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Submit listing'}
      </button>

      {status && <p className={`status ${status.type}`}>{status.message}</p>}
    </form>
  );
}
