import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import api from '../services/api';
import { Plus, Pencil, Trash2, X, Calendar, RefreshCw } from 'lucide-react';
import './subscriptions.css';

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingDay, setBillingDay] = useState(1);
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [color, setColor] = useState('#E50914'); // Default netflix redish

  const fetchData = async () => {
    setLoading(true);
    try {
      const [subRes, catRes, accRes] = await Promise.all([
        api.get('/api/subscriptions'),
        api.get('/api/categories'),
        api.get('/api/accounts')
      ]);
      setSubscriptions(subRes.data);
      setCategories(catRes.data);
      setAccounts(accRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Excluir esta assinatura?')) return;
    try {
      await api.delete(`/api/subscriptions/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setName('');
    setAmount('');
    setBillingDay(1);
    setCategoryId('');
    setAccountId(accounts.length > 0 ? accounts[0].id : '');
    setColor('#E50914');
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setName(s.name);
    setAmount(String(s.amount));
    setBillingDay(s.billing_day);
    setCategoryId(s.category_id);
    setAccountId(s.account_id);
    setColor(s.color);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!categoryId || !accountId) return alert('Selecione categoria e conta.');
    if (billingDay < 1 || billingDay > 31) return alert('Dia de vencimento inválido.');
    
    const payload = {
      name,
      amount: parseFloat(amount),
      billing_day: parseInt(billingDay, 10),
      category_id: categoryId,
      account_id: accountId,
      color,
      is_active: true
    };

    try {
      if (editing) {
        await api.put(`/api/subscriptions/${editing.id}`, payload);
      } else {
        await api.post('/api/subscriptions', payload);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  // Calculate total fixed cost
  const totalCost = subscriptions.reduce((acc, sub) => acc + parseFloat(sub.amount), 0);

  return (
    <MainLayout title="Assinaturas">
      <div className="animate-slide-up">
        
        {/* Summary Card */}
        <div className="subs-summary-card">
          <div className="subs-summary-icon">
            <RefreshCw size={32} />
          </div>
          <div className="subs-summary-info">
            <div className="subs-summary-label">Custo Fixo Total por Mês</div>
            <div className="subs-summary-value">{formatCurrency(totalCost)}</div>
          </div>
        </div>

        <div className="subs-header-actions">
          <h2>Seus Serviços</h2>
          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} /> Nova Assinatura
          </Button>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Carregando...</p>
        ) : subscriptions.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma assinatura cadastrada.</p>
          </div>
        ) : (
          <div className="subs-grid">
            {subscriptions.map(sub => {
              const cat = categories.find(c => c.id === sub.category_id);
              const initial = sub.name.substring(0, 1).toUpperCase();
              
              return (
                <div key={sub.id} className="sub-card">
                  <div className="sub-card-header">
                    <div className="sub-card-icon-wrapper">
                      <div className="sub-card-icon" style={{ backgroundColor: sub.color }}>
                        {initial}
                      </div>
                      <div>
                        <div className="sub-card-title">{sub.name}</div>
                        <div className="sub-card-cat">{cat?.name}</div>
                      </div>
                    </div>
                    <div className="sub-card-actions table-actions">
                      <button className="table-action-btn" onClick={() => openEdit(sub)}>
                        <Pencil size={14} />
                      </button>
                      <button className="table-action-btn danger" onClick={() => handleDelete(sub.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="sub-card-body">
                    <div className="sub-card-amount">{formatCurrency(sub.amount)}</div>
                    <div className="sub-card-date">
                      <Calendar size={14} /> Dia {sub.billing_day}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Editar Assinatura' : 'Nova Assinatura'}</h2>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="modal-form">
              <Input
                id="s-name"
                label="Nome do Serviço"
                placeholder="Ex: Netflix, Academia, Aluguel"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input
                  id="s-amount"
                  label="Valor Mensal (R$)"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  required
                />
                <Input
                  id="s-day"
                  label="Dia de Cobrança"
                  type="number"
                  min="1"
                  max="31"
                  value={billingDay}
                  onChange={e => setBillingDay(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Categoria</label>
                  <select 
                    className="filter-select" 
                    style={{ width: '100%', padding: '0.75rem 1rem' }}
                    value={categoryId} 
                    onChange={e => setCategoryId(e.target.value)}
                    required
                  >
                    <option value="" disabled>Selecione...</option>
                    {categories.filter(c => c.type === 'expense').map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Conta Principal</label>
                  <select 
                    className="filter-select" 
                    style={{ width: '100%', padding: '0.75rem 1rem' }}
                    value={accountId} 
                    onChange={e => setAccountId(e.target.value)}
                    required
                  >
                    <option value="" disabled>Selecione...</option>
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label className="input-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Cor de Identificação</label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {['#E50914', '#1DB954', '#00A8E1', '#6666FF', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: c,
                        border: color === c ? '3px solid var(--text-primary)' : '3px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="primary">{editing ? 'Salvar' : 'Criar'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default Subscriptions;
