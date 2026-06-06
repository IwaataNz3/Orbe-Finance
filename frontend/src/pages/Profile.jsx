import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, AlertCircle, User as UserIcon } from 'lucide-react';
import './profile.css';

const Profile = () => {
  const { user, login } = useAuth(); // We can re-use login or a generic context update if we want to reflect name changes instantly, but we can also just fetch
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [originalEmail, setOriginalEmail] = useState('');

  useEffect(() => {
    // Fetch current user details
    const fetchUser = async () => {
      try {
        const res = await api.get('/api/users/me');
        setName(res.data.name);
        setEmail(res.data.email);
        setOriginalEmail(res.data.email);
      } catch (err) {
        console.error('Erro ao buscar perfil:', err);
      }
    };
    fetchUser();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password && password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const payload = { name, email };
      if (password) {
        payload.password = password;
      }
      if (email !== originalEmail || password) {
        if (!currentPassword) {
          setError('A senha atual é necessária para alterar o e-mail ou a senha.');
          setLoading(false);
          return;
        }
        payload.current_password = currentPassword;
      }

      await api.put('/api/users/me', payload);
      setSuccess('Perfil atualizado com sucesso!');
      setOriginalEmail(email);
      setPassword('');
      setConfirmPassword('');
      setCurrentPassword('');
      
      // Update local storage name if needed, but since we rely on Context we might need a refresh.
      // Easiest is to let user know it was saved.
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao atualizar perfil.');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (n) => {
    if (!n) return 'U';
    return n.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <MainLayout title="Meu Perfil">
      <div className="profile-container animate-slide-up">
        
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {getInitials(name)}
            </div>
            <div className="profile-title">
              <h3>{name || 'Carregando...'}</h3>
              <p>{email}</p>
            </div>
          </div>

          {success && (
            <div className="success-message animate-fade-in">
              <CheckCircle2 size={20} />
              {success}
            </div>
          )}

          {error && (
            <div className="error-message animate-fade-in">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="profile-form">
            <h4 className="profile-section-title">Dados Pessoais</h4>
            <div className="form-row">
              <Input
                id="profile-name"
                label="Nome completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                id="profile-email"
                label="E-mail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <h4 className="profile-section-title">Alterar Senha</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
              Deixe os campos em branco se não quiser alterar a senha.
            </p>
            <div className="form-row">
              <Input
                id="profile-pwd"
                label="Nova senha"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
              />
              <Input
                id="profile-pwd-confirm"
                label="Confirmar nova senha"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="********"
              />
            </div>

            {(email !== originalEmail || password) && (
              <>
                <h4 className="profile-section-title" style={{ color: 'var(--danger)', marginTop: '0.5rem' }}>Confirmação de Segurança</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                  Digite sua senha atual para autorizar as alterações de segurança.
                </p>
                <div className="form-row">
                  <Input
                    id="profile-current-pwd"
                    label="Senha atual"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="********"
                    required
                  />
                </div>
              </>
            )}

            <div className="profile-actions">
              <Button type="button" variant="outline" onClick={() => window.location.reload()}>
                Descartar Alterações
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Salvando...' : 'Salvar Perfil'}
              </Button>
            </div>
          </form>
        </div>

      </div>
    </MainLayout>
  );
};

export default Profile;
