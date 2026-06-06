import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import { BarChart3, Shield, TrendingUp } from 'lucide-react';
import orbeLogo from '../assets/orbe_logo.png';
import './auth.css';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao criar conta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* ---- LEFT: Visual Panel ---- */}
      <div className="auth-left">
        <div className="auth-left-shapes">
          <div className="auth-shape auth-shape-1"></div>
          <div className="auth-shape auth-shape-2"></div>
          <div className="auth-shape auth-shape-3"></div>
        </div>

        <div className="auth-left-content">
          <div className="auth-left-logo">
            <img src={orbeLogo} alt="Orbe" className="auth-logo-img" />
            Orbe
          </div>

          <div className="auth-left-hero">
            <h2>Comece a organizar sua vida financeira.</h2>
            <p>
              Crie sua conta em segundos e tenha acesso 
              completo ao dashboard. É 100% gratuito.
            </p>

            <div className="auth-left-features">
              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <BarChart3 size={18} />
                </div>
                Gráficos e relatórios em tempo real
              </div>
              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <Shield size={18} />
                </div>
                Dados criptografados e seguros
              </div>
              <div className="auth-feature-item">
                <div className="auth-feature-icon">
                  <TrendingUp size={18} />
                </div>
                Metas financeiras com progresso visual
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---- RIGHT: Register Form ---- */}
      <div className="auth-right">
        <div className="auth-form-wrapper animate-slide-up">
          <div className="auth-form-header">
            <img src={orbeLogo} alt="Orbe" className="auth-form-logo" />
            <h1>Criar nova conta</h1>
            <p>Preencha os dados abaixo para começar</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <Input
              id="register-name"
              label="Nome completo"
              type="text"
              placeholder="Seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              id="register-email"
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="auth-password-grid">
              <Input
                id="register-password"
                label="Senha"
                type="password"
                placeholder="Mín. 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                id="register-confirm"
                label="Confirmar senha"
                type="password"
                placeholder="Repita a senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              <span>
                {loading && <div className="auth-spinner"></div>}
                Criar conta
              </span>
            </button>
          </form>

          <p className="auth-footer-text">
            Já tem uma conta? <Link to="/login">Fazer login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
