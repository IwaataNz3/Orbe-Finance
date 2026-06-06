import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import { BarChart3, Shield, TrendingUp } from 'lucide-react';
import orbeLogo from '../assets/orbe_logo.png';
import './auth.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError('E-mail ou senha incorretos.');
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
            <h2>Suas finanças sob controle total.</h2>
            <p>
              Acompanhe receitas, despesas e metas em um único 
              dashboard intuitivo. Tome decisões inteligentes 
              com dados claros.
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

      {/* ---- RIGHT: Login Form ---- */}
      <div className="auth-right">
        <div className="auth-form-wrapper animate-slide-up">
          <div className="auth-form-header">
            <img src={orbeLogo} alt="Orbe" className="auth-form-logo" />
            <h1>Bem-vindo de volta</h1>
            <p>Entre na sua conta para acessar o painel</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <Input
              id="login-email"
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              id="login-password"
              label="Senha"
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              <span>
                {loading && <div className="auth-spinner"></div>}
                Entrar
              </span>
            </button>
          </form>

          <p className="auth-footer-text">
            Não tem uma conta? <Link to="/register">Criar conta grátis</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
