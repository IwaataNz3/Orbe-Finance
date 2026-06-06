import React from 'react';
import './ui.css';

const Input = ({ label, id, error, ...props }) => {
  return (
    <div className="input-group">
      {label && <label htmlFor={id} className="input-label">{label}</label>}
      <input
        id={id}
        className="input-field"
        {...props}
      />
      {error && <span className="text-danger text-sm mt-1">{error}</span>}
    </div>
  );
};

export default Input;
