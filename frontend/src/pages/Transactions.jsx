import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import api from '../services/api';
import { 
  ChevronLeft, ChevronRight, Plus, Pencil, Trash2, X, Check, Clock 
} from 'lucide-react';
import './transactions.css';

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatDate = (dateString) => {
  const [y, m, d] = dateString.split('-');
  return `${d}/${m}/${y}`;
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [currentDate, setCurrentDate] = useState(new Date());
  const [filterType, setFilterType] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterAccount, setFilterAccount] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // Form State
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [isPaid, setIsPaid] = useState(true);

  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [transRes, catRes, accRes] = await Promise.all([
        api.get('/api/transactions', {
          params: {
            month,
            year,
            type: filterType || undefined,
            category_id: filterCategory || undefined,
            account_id: filterAccount || undefined
          }
        }),
        api.get('/api/categories'),
        api.get('/api/accounts')
      ]);
      setTransactions(transRes.data);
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
  }, [month, year, filterType, filterCategory, filterAccount]);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  const toggleStatus = async (transaction) => {
    try {
      await api.put(`/api/transactions/${transaction.id}`, {
        is_paid: !transaction.is_paid
      });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir esta transação?')) return;
    try {
      await api.delete(`/api/transactions/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setType('expense');
    setAmount('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setCategoryId('');
    setAccountId(accounts.length > 0 ? accounts[0].id : '');
    setIsPaid(true);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setType(t.type);
    setAmount(String(t.amount));
    setDescription(t.description);
    setDate(t.date);
    setCategoryId(t.category_id);
    setAccountId(t.account_id);
    setIsPaid(t.is_paid);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!categoryId || !accountId) return alert('Selecione categoria e conta.');
    
    const payload = {
      type,
      amount: parseFloat(amount),
      description,
      date,
      category_id: categoryId,
      account_id: accountId,
      is_paid: isPaid
    };

    try {
      if (editing) {
        await api.put(`/api/transactions/${editing.id}`, payload);
      } else {
        await api.post('/api/transactions', payload);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredCategories = categories.filter(c => c.type === type);

  return (
    <MainLayout title="Transações">
      <div className="transactions-controls">
        <div className="month-selector">
          <button onClick={prevMonth}><ChevronLeft size={18} /></button>
          <span>{MONTHS[month - 1]} {year}</span>
          <button onClick={nextMonth}><ChevronRight size={18} /></button>
        </div>

        <div className="transactions-filters">
          <select 
            className="filter-select" 
            value={filterType} 
            onChange={e => setFilterType(e.target.value)}
          >
            <option value="">Todos os tipos</option>
            <option value="income">Receitas</option>
            <option value="expense">Despesas</option>
          </select>

          <select 
            className="filter-select" 
            value={filterAccount} 
            onChange={e => setFilterAccount(e.target.value)}
          >
            <option value="">Todas as contas</option>
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>{acc.name}</option>
            ))}
          </select>

          <Button variant="primary" onClick={openCreate}>
            <Plus size={16} /> Nova
          </Button>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Carregando...</p>
      ) : transactions.length === 0 ? (
        <div className="empty-state">
          <p>Nenhuma transação encontrada para este mês.</p>
        </div>
      ) : (
        <div className="table-container animate-slide-up">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th>Conta</th>
                <th>Valor</th>
                <th>Status</th>
                <th style={{ width: '80px', textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => {
                const cat = categories.find(c => c.id === t.category_id);
                const acc = accounts.find(a => a.id === t.account_id);
                return (
                  <tr key={t.id}>
                    <td>{formatDate(t.date)}</td>
                    <td className="td-description">{t.description}</td>
                    <td>
                      {cat && (
                        <div className="td-category">
                          <div className="td-category-dot" style={{ backgroundColor: cat.color }} />
                          {cat.name}
                        </div>
                      )}
                    </td>
                    <td>{acc?.name}</td>
                    <td className={`td-amount ${t.type} privacy-blur`}>
                      {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                    </td>
                    <td>
                      <button 
                        className={`status-badge ${t.is_paid ? 'paid' : 'pending'}`}
                        onClick={() => toggleStatus(t)}
                      >
                        {t.is_paid ? (
                          <><Check size={12} /> Pago</>
                        ) : (
                          <><Clock size={12} /> Pendente</>
                        )}
                      </button>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button className="table-action-btn" onClick={() => openEdit(t)}>
                          <Pencil size={14} />
                        </button>
                        <button className="table-action-btn danger" onClick={() => handleDelete(t.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Nova/Editar Transação */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Editar Transação' : 'Nova Transação'}</h2>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="modal-form">
              <label className="input-label" style={{ marginBottom: '0.5rem' }}>Tipo</label>
              <div className="tabs" style={{ marginBottom: '1.25rem' }}>
                <button type="button" className={`tab-btn ${type === 'expense' ? 'active' : ''}`} onClick={() => setType('expense')}>
                  Despesa
                </button>
                <button type="button" className={`tab-btn ${type === 'income' ? 'active' : ''}`} onClick={() => setType('income')}>
                  Receita
                </button>
              </div>

              <Input
                id="t-desc"
                label="Descrição"
                placeholder="Ex: Aluguel, Supermercado..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
              />
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input
                  id="t-amount"
                  label="Valor (R$)"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  required
                />
                <Input
                  id="t-date"
                  label="Data"
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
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
                    {filteredCategories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Conta</label>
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <input 
                  type="checkbox" 
                  id="t-paid" 
                  checked={isPaid}
                  onChange={e => setIsPaid(e.target.checked)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <label htmlFor="t-paid" style={{ cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  {type === 'expense' ? 'Despesa Paga' : 'Receita Recebida'}
                </label>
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

export default Transactions;
