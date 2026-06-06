import React from 'react';
import './ui.css';

const Button = ({ children, type = 'button', variant = 'primary', className = '', isLoading = false, ...props }) => {
  return (
    <button 
      type={type} 
      className={`btn btn-${variant} ${className} ${isLoading ? 'btn-loading' : ''}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading && <span className="spinner"></span>}
      {children}
    </button>
  );
};

export default Button;
