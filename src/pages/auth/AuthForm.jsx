import React from 'react';
import { Link } from 'react-router-dom';
import './Auth.css';

export default function AuthForm({ title, error, fields, submitLabel, onSubmit, switchText, switchTo, switchLabel }) {
  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>{title}</h2>
        {error && <p className="error-msg">{error}</p>}
        <form onSubmit={onSubmit}>
          {fields.map(({ label, type, value, onChange }) => (
            <div className="input-group" key={label}>
              <label>{label}</label>
              <input type={type} value={value} onChange={(e) => onChange(e.target.value)} required />
            </div>
          ))}
          <button type="submit" className="btn-primary full-width">{submitLabel}</button>
        </form>
        <p className="auth-switch">{switchText} <Link to={switchTo}>{switchLabel}</Link></p>
      </div>
    </div>
  );
}
