import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { usePrivacy } from '../../context/PrivacyContext';
import { Sun, Moon, Menu, Eye, EyeOff } from 'lucide-react';
import './layout.css';

const Header = ({ title, onMenuClick }) => {
  const { theme, toggleTheme } = useTheme();
  const { isPrivacyMode, togglePrivacy } = usePrivacy();

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-menu-btn" onClick={onMenuClick} aria-label="Menu">
          <Menu size={20} />
        </button>
        <h1 className="header-title">{title}</h1>
      </div>
      <div className="header-right">
        <button
          className="header-icon-btn"
          onClick={togglePrivacy}
          aria-label={isPrivacyMode ? 'Mostrar valores' : 'Ocultar valores'}
          title={isPrivacyMode ? 'Mostrar valores' : 'Ocultar valores'}
        >
          {isPrivacyMode ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
        <button
          className="header-icon-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
};

export default Header;
