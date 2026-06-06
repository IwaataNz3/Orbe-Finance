import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import api from '../services/api';
import { Landmark, Plus, Pencil, Trash2, X } from 'lucide-react';
import './management.css';

const COLORS = [
  '#6666FF', '#B8BAFF', '#3B82F6', '#22D3EE', '#14B8A6',
  '#10B981', '#B9F0D7', '#F59E0B', '#F97316', '#EF4444',
  '#EC4899', '#8B5CF6',
];

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [name, setName] = useState('');
  const [bank, setBank] = useState('');
  const [color, setColor] = useState('#6666FF');
  const [initialBalance, setInitialBalance] = useState('');

  const fetchAccounts = async () => {
    try {
      const res = await api.get('/api/accounts');
      setAccounts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAccounts(); }, []);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setBank('');
    setColor('#6666FF');
    setInitialBalance('');
    setModalOpen(true);
  };

  const openEdit = (acc) => {
    setEditing(acc);
    setName(acc.name);
    setBank(acc.bank || '');
    setColor(acc.color);
    setInitialBalance(String(acc.initial_balance));
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name,
      bank,
      color,
      initial_balance: parseFloat(initialBalance) || 0,
    };
    try {
      if (editing) {
        await api.put(`/api/accounts/${editing.id}`, payload);
      } else {
        await api.post('/api/accounts', payload);
      }
      setModalOpen(false);
      fetchAccounts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir esta conta?')) return;
    try {
      await api.delete(`/api/accounts/${id}`);
      fetchAccounts();
    } catch (err) {
      console.error(err);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.initial_balance || 0), 0);

  return (
    <MainLayout title="Contas">
      <div className="page-header">
        <h2>
          {accounts.length} {accounts.length === 1 ? 'conta' : 'contas'} • Saldo total: {formatCurrency(totalBalance)}
        </h2>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={16} /> Nova Conta
        </Button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Carregando...</p>
      ) : accounts.length === 0 ? (
        <div className="empty-state">
          <Landmark size={48} />
          <p>Nenhuma conta cadastrada</p>
          <p style={{ fontSize: '0.8125rem', marginTop: '0.5rem' }}>
            Adicione suas contas bancárias para começar
          </p>
        </div>
      ) : (
        <div className="items-grid">
          {accounts.map(acc => (
            <div key={acc.id} className="item-card">
              <div className="item-card-icon" style={{ backgroundColor: acc.color }}>
                <Landmark size={20} />
              </div>
              <div className="item-card-info">
                <div className="item-card-name">{acc.name}</div>
                {acc.bank && <div className="account-bank">{acc.bank}</div>}
                <div className="account-balance privacy-blur" style={{ marginTop: '0.5rem' }}>
                  {formatCurrency(acc.initial_balance)}
                </div>
              </div>
              <div className="item-card-actions">
                <button className="item-action-btn" onClick={() => openEdit(acc)} title="Editar">
                  <Pencil size={14} />
                </button>
                <button className="item-action-btn danger" onClick={() => handleDelete(acc.id)} title="Excluir">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Editar Conta' : 'Nova Conta'}</h2>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <Input
                id="acc-name"
                label="Nome da conta"
                placeholder="Ex: Nubank"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
              <Input
                id="acc-bank"
                label="Banco (opcional)"
                placeholder="Ex: Banco do Brasil"
                value={bank}
                onChange={e => setBank(e.target.value)}
              />
              <Input
                id="acc-balance"
                label="Saldo inicial"
                type="number"
                step="0.01"
                placeholder="0,00"
                value={initialBalance}
                onChange={e => setInitialBalance(e.target.value)}
              />

              <label className="input-label" style={{ marginBottom: '0.5rem' }}>Cor</label>
              <div className="color-picker">
                {COLORS.map(c => (
                  <div
                    key={c}
                    className={`color-swatch ${color === c ? 'selected' : ''}`}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>

              <div className="modal-actions">
                <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="primary">{editing ? 'Salvar' : 'Criar'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default Accounts;
