import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Tags,
  Landmark,
  Calendar,
  FileBarChart,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import orbeLogo from '../../assets/orbe_logo.png';
import './layout.css';

const navItems = [
  { label: 'Painel', section: 'Principal' },
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transações' },
  { label: 'Gestão', section: 'Gestão' },
  { to: '/categories', icon: Tags, label: 'Categorias' },
  { to: '/accounts', icon: Landmark, label: 'Contas' },
  { to: '/subscriptions', icon: Calendar, label: 'Assinaturas' },
  { label: 'Análise', section: 'Análise' },
  { to: '/reports', icon: FileBarChart, label: 'Relatórios' },
  { label: 'Configurações', section: 'Configurações' },
  { to: '/profile', icon: UserIcon, label: 'Meu Perfil' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'visible' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <img src={orbeLogo} alt="Orbe" className="sidebar-brand-logo" />
          <span className="sidebar-brand-name">Orbe</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item, index) => {
            if (item.section) {
              return (
                <div key={index} className="sidebar-section-label">
                  {item.section}
                </div>
              );
            }

            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
                end={item.to === '/'}
                onClick={onClose}
              >
                <Icon size={20} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer / User */}
        <div className="sidebar-footer">
          <button className="sidebar-link" onClick={logout}>
            <LogOut size={20} />
            Sair
          </button>
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {getInitials(user?.name)}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-email">{user?.email}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
