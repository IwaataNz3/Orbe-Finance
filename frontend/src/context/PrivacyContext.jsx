import React, { createContext, useContext, useState, useEffect } from 'react';

const PrivacyContext = createContext();

export const PrivacyProvider = ({ children }) => {
  // Load from localStorage or default to false
  const [isPrivacyMode, setIsPrivacyMode] = useState(() => {
    const saved = localStorage.getItem('orbe_privacy_mode');
    return saved ? JSON.parse(saved) : false;
  });

  const togglePrivacy = () => {
    setIsPrivacyMode((prev) => !prev);
  };

  useEffect(() => {
    localStorage.setItem('orbe_privacy_mode', JSON.stringify(isPrivacyMode));
    
    // Toggle a global class on the body to handle CSS blurring
    if (isPrivacyMode) {
      document.body.classList.add('privacy-active');
    } else {
      document.body.classList.remove('privacy-active');
    }
  }, [isPrivacyMode]);

  return (
    <PrivacyContext.Provider value={{ isPrivacyMode, togglePrivacy }}>
      {children}
    </PrivacyContext.Provider>
  );
};

export const usePrivacy = () => {
  const context = useContext(PrivacyContext);
  if (!context) {
    throw new Error('usePrivacy must be used within a PrivacyProvider');
  }
  return context;
};
