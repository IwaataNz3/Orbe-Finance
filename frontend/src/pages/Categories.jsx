import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import api from '../services/api';
import { Tags, Plus, Pencil, Trash2, X } from 'lucide-react';
import './management.css';

const COLORS = [
  '#6666FF', '#B8BAFF', '#3B82F6', '#22D3EE', '#14B8A6',
  '#10B981', '#B9F0D7', '#F59E0B', '#F97316', '#EF4444',
  '#EC4899', '#8B5CF6',
];

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('expense');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [name, setName] = useState('');
  const [color, setColor] = useState('#6666FF');
  const [type, setType] = useState('expense');
  const [budget, setBudget] = useState('');

  const fetchCategories = async () => {
    try {
      const res = await api.get('/api/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const filtered = categories.filter(c => c.type === activeTab);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setColor('#6666FF');
    setType(activeTab);
    setBudget('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setColor(cat.color);
    setType(cat.type);
    setBudget(cat.budget ? String(cat.budget) : '');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { name, color, type, icon: 'tag', budget: budget ? parseFloat(budget) : 0 };
      if (editing) {
        await api.put(`/api/categories/${editing.id}`, payload);
      } else {
        await api.post('/api/categories', payload);
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Excluir esta categoria?')) return;
    try {
      await api.delete(`/api/categories/${id}`);
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <MainLayout title="Categorias">
      <div className="page-header">
        <h2>{filtered.length} categorias de {activeTab === 'expense' ? 'despesa' : 'receita'}</h2>
        <Button variant="primary" onClick={openCreate}>
          <Plus size={16} /> Nova Categoria
        </Button>
      </div>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'expense' ? 'active' : ''}`}
          onClick={() => setActiveTab('expense')}
        >
          Despesas
        </button>
        <button
          className={`tab-btn ${activeTab === 'income' ? 'active' : ''}`}
          onClick={() => setActiveTab('income')}
        >
          Receitas
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Carregando...</p>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Tags size={48} />
          <p>Nenhuma categoria encontrada</p>
        </div>
      ) : (
        <div className="items-grid">
          {filtered.map(cat => (
            <div key={cat.id} className="item-card">
              <div className="item-card-icon" style={{ backgroundColor: cat.color }}>
                <Tags size={20} />
              </div>
              <div className="item-card-info">
                <div className="item-card-name">{cat.name}</div>
                <div className="item-card-meta">
                  {cat.type === 'income' ? 'Receita' : 'Despesa'}
                  {cat.is_default && ' • Padrão'}
                </div>
              </div>
              <div className="item-card-actions">
                <button className="item-action-btn" onClick={() => openEdit(cat)} title="Editar">
                  <Pencil size={14} />
                </button>
                <button className="item-action-btn danger" onClick={() => handleDelete(cat.id)} title="Excluir">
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
              <h2>{editing ? 'Editar Categoria' : 'Nova Categoria'}</h2>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <Input
                id="cat-name"
                label="Nome da categoria"
                placeholder="Ex: Alimentação"
                value={name}
                onChange={e => setName(e.target.value)}
                required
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

              <label className="input-label" style={{ marginBottom: '0.5rem' }}>Tipo</label>
              <div className="tabs" style={{ marginBottom: '0' }}>
                <button type="button" className={`tab-btn ${type === 'expense' ? 'active' : ''}`} onClick={() => setType('expense')}>
                  Despesa
                </button>
                <button type="button" className={`tab-btn ${type === 'income' ? 'active' : ''}`} onClick={() => setType('income')}>
                  Receita
                </button>
              </div>

              {type === 'expense' && (
                <Input
                  id="cat-budget"
                  label="Orçamento mensal (R$) — opcional"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 800,00"
                  value={budget}
                  onChange={e => setBudget(e.target.value)}
                />
              )}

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

export default Categories;
