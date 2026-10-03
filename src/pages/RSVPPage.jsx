import { useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function RSVPPage() {
  const [formData, setFormData] = useState({
    attendance: 'yes',
    preWeddingDinner: '',
    preWeddingDinnerGuests: 1,
    guestNames: [''], // Starts with one empty name block by default
    dietary: { vegetarian: false, vegan: false, glutenFree: false, nutAllergy: false },
    otherDietary: '',
    hasAccommodation: 'no',
    musicRequests: ''
  });
  const [submissionStatus, setSubmissionStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, dietary: { ...prev.dietary, [name]: checked } }));
  };

  // --- Dynamic Guest Name Handlers ---
  const handleNameChange = (index, value) => {
    const newNames = [...formData.guestNames];
    newNames[index] = value;
    setFormData(prev => ({ ...prev, guestNames: newNames }));
  };

  const handleAddName = () => {
    setFormData(prev => ({ ...prev, guestNames: [...prev.guestNames, ''] }));
  };

  const handleRemoveName = (index) => {
    if (formData.guestNames.length > 1) {
      const newNames = formData.guestNames.filter((_, i) => i !== index);
      setFormData(prev => ({ ...prev, guestNames: newNames }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submissionStatus === 'submitting' || submissionStatus === 'success') return;
    setErrorMessage('');
    const guestNames = formData.guestNames.map(name => name.trim()).filter(Boolean);
    if (guestNames.length === 0) {
      setErrorMessage('Please enter your full name so we know who is responding.');
      return;
    }

    const dinnerGuests = Number(formData.preWeddingDinnerGuests);
    if (!['yes', 'no'].includes(formData.preWeddingDinner) ||
        (formData.preWeddingDinner === 'yes' && (!Number.isInteger(dinnerGuests) || dinnerGuests < 1))) {
      setErrorMessage('Please select your dinner attendance and provide a valid guest count if attending.');
      return;
    }

    const finalPayload = {
      preWeddingDinner: formData.preWeddingDinner,
      preWeddingDinnerGuests: formData.preWeddingDinner === 'yes' ? dinnerGuests : 0,
      attendance: formData.attendance,
      groupSize: guestNames.length,
      guestNames,
      dietary: formData.attendance === 'yes' ? formData.dietary : { vegetarian: false, vegan: false, glutenFree: false, nutAllergy: false },
      otherDietary: formData.attendance === 'yes' ? formData.otherDietary : '',
      hasAccommodation: formData.attendance === 'yes' ? formData.hasAccommodation : 'no',
      musicRequests: formData.attendance === 'yes' ? formData.musicRequests : '',
      hasResponded: true, 
      respondedAt: new Date().toISOString()
    };

    setSubmissionStatus('submitting');
    try {
      await addDoc(collection(db, 'guests'), finalPayload);
      setSubmissionStatus('success');
    } catch (error) {
      console.error('Error submitting RSVP:', error);
      setSubmissionStatus('idle');
      setErrorMessage('Your RSVP could not be sent. Please try again. Your answers are still here.');
    }
  };

  return (
    <div className="main-wedding-site page-content-wrapper">
      <div className="form-container-panel">
        
        <header className="form-header">
          <h1 className="rsvp-main-title">RSVP</h1>
          <p className="rsvp-subtitle">Please share your name and let us know if you can join us.</p>
        </header>

        {submissionStatus === 'success' ? (
          <section className="information-panel" role="status">
            <h2 className="section-heading-bw">Thank you for responding</h2>
            <p>Your RSVP has been received successfully.</p>
          </section>
        ) : (
        <form onSubmit={handleSubmit} className="conventional-form" aria-busy={submissionStatus === 'submitting'}>

          {/* Section 2: Attendance */}
          <h2 className="form-section-title">Attendance</h2>
          <div className="form-group">
            <label htmlFor="attendance">Will you be celebrating with us?</label>
            <div className="select-wrapper">
              <select id="attendance" name="attendance" className="form-control select-control" value={formData.attendance} onChange={handleChange}>
                <option value="yes">Joyfully Accept</option>
                <option value="no">Regretfully Decline</option>
              </select>
            </div>
          </div>

              <h2 className="form-section-title">Guest Details</h2>
              <div className="form-group">
                <p id="guest-names-help" className="form-help-text">Please enter the full names of everyone you are responding for, even if you cannot attend.</p>
                
                {formData.guestNames.map((name, index) => (
                  <div key={index} className="dynamic-input-row">
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder={`Guest ${index + 1} Full Name`} aria-label={`Guest ${index + 1} Full Name`}
                      aria-describedby="guest-names-help"
                      autoComplete={index === 0 ? 'name' : 'off'}
                      value={name}
                      onChange={(e) => handleNameChange(index, e.target.value)}
                      required={index === 0}
                    />
                    <button 
                      type="button" 
                      className="btn-remove"
                      onClick={() => handleRemoveName(index)}
                      disabled={formData.guestNames.length === 1}
                      title="Remove Guest" aria-label={`Remove Guest ${index + 1}`}
                    >
                      ✕
                    </button>
                  </div>
                ))}
                
                <button type="button" className="btn-add" onClick={handleAddName}>
                  + Add Another Guest
                </button>
              </div>

          {formData.attendance === 'yes' && (
            <>
              <h2 className="form-section-title">Preferences</h2>
              <div className="form-group">
                <label>Allergies & Dietary Requirements</label>
                <div className="inline-checkboxes">
                  <label className="checkbox-label">
                    <input type="checkbox" name="vegetarian" checked={formData.dietary.vegetarian} onChange={handleCheckboxChange} /> 
                    <span>Vegetarian</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" name="vegan" checked={formData.dietary.vegan} onChange={handleCheckboxChange} /> 
                    <span>Vegan</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" name="glutenFree" checked={formData.dietary.glutenFree} onChange={handleCheckboxChange} /> 
                    <span>Gluten-Free</span>
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" name="nutAllergy" checked={formData.dietary.nutAllergy} onChange={handleCheckboxChange} /> 
                    <span>Nut Allergy</span>
                  </label>
                </div>
                <input type="text" name="otherDietary" className="form-control legacy-margin-top" placeholder="Other requirements or specific details..." value={formData.otherDietary} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="hasAccommodation">Accommodation Status</label>
                <div className="select-wrapper">
                  <select id="hasAccommodation" name="hasAccommodation" className="form-control select-control" value={formData.hasAccommodation} onChange={handleChange}>
                    <option value="no">No, still looking / staying elsewhere</option>
                    <option value="yes">Yes, secured nearby</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="musicRequests">Dance Floor Music Requests</label>
                <input type="text" id="musicRequests" name="musicRequests" className="form-control" placeholder="Song title - Artist" value={formData.musicRequests} onChange={handleChange} />
              </div>
            </>
          )}

          <h2 className="form-section-title">Pre-Wedding Dinner</h2>
          <div className="form-group">
            <p id="dinner-help" className="section-helper-text">Optional, informal pre-wedding dinner at Red Ivory on 23 April 2027, the night before the wedding. R300 per person.</p>
            <label htmlFor="preWeddingDinner">Will you join us for the pre-wedding dinner?</label>
            <select id="preWeddingDinner" name="preWeddingDinner" className="form-control select-control"
              value={formData.preWeddingDinner} onChange={handleChange} aria-describedby="dinner-help" required>
              <option value="" disabled>Please select</option>
              <option value="yes">Yes, we’d love to join</option>
              <option value="no">No, thank you</option>
            </select>
          </div>
          {formData.preWeddingDinner === 'yes' && (
            <div className="form-group">
              <label htmlFor="preWeddingDinnerGuests">Number of guests joining the dinner</label>
              <input id="preWeddingDinnerGuests" name="preWeddingDinnerGuests" type="number" min="1" step="1"
                className="form-control" value={formData.preWeddingDinnerGuests} onChange={handleChange} required />
            </div>
          )}
          <div className="form-submit-container">
            {errorMessage && <p className="section-helper-text" role="alert">{errorMessage}</p>}
            <button type="submit" className="btn-submit" disabled={submissionStatus === 'submitting'}>
              {submissionStatus === 'submitting' ? 'Sending your RSVP…' : 'Submit Response'}
            </button>
          </div>

        </form>
        )}
      </div>
    </div>
  );
}
