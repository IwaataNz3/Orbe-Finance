import React, { useState, useEffect } from 'react';
import MainLayout from '../components/layout/MainLayout';
import Button from '../components/ui/Button';
import api from '../services/api';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import './reports.css';

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());
  const [annualData, setAnnualData] = useState([]);
  const [rankingData, setRankingData] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [annualRes, rankRes] = await Promise.all([
        api.get('/api/reports/annual-summary', { params: { year } }),
        api.get('/api/reports/category-ranking', { params: { year } })
      ]);
      setAnnualData(annualRes.data);
      setRankingData(rankRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [year]);

  const handleExport = async () => {
    try {
      const response = await api.get('/api/reports/export', {
        params: { year },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `transacoes_${year}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Erro ao exportar:', err);
      alert('Erro ao exportar os dados.');
    }
  };

  // Custom tooltip for bar chart
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          padding: '1rem',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold' }}>{label} {year}</p>
          <p className="privacy-blur" style={{ margin: 0, color: '#10B981', fontSize: '0.875rem' }}>
            Receitas: {formatCurrency(payload[0].value)}
          </p>
          <p className="privacy-blur" style={{ margin: 0, color: '#EF4444', fontSize: '0.875rem' }}>
            Despesas: {formatCurrency(payload[1].value)}
          </p>
          <hr style={{ margin: '0.5rem 0', borderColor: 'var(--border-color)', opacity: 0.5 }} />
          <p className="privacy-blur" style={{ margin: 0, fontWeight: 'bold', fontSize: '0.875rem', color: (payload[0].value - payload[1].value) >= 0 ? '#10B981' : '#EF4444' }}>
            Balanço: {formatCurrency(payload[0].value - payload[1].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <MainLayout title="Relatórios e Análise">
      <div className="animate-slide-up">
        
        <div className="reports-header">
          <h2>Visão Anual</h2>
          <div className="reports-controls">
            <div className="year-selector">
              <button onClick={() => setYear(y => y - 1)}><ChevronLeft size={18} /></button>
              <span>{year}</span>
              <button onClick={() => setYear(y => y + 1)}><ChevronRight size={18} /></button>
            </div>
            
            <Button variant="outline" onClick={handleExport}>
              <Download size={16} style={{ marginRight: '0.5rem' }} /> Exportar CSV
            </Button>
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Carregando relatórios...</p>
        ) : (
          <div className="reports-grid">
            
            <div className="report-card">
              <div className="report-card-title">Receitas vs Despesas ({year})</div>
              <div className="report-chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={annualData} margin={{ top: 20, right: 0, left: -20, bottom: 5 }} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fontSize: 12 }} 
                      axisLine={false} 
                      tickLine={false} 
                      tickMargin={10}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }} 
                      tickFormatter={(value) => `R$ ${value}`}
                      axisLine={false} 
                      tickLine={false} 
                    />
                    <Tooltip cursor={{ fill: 'rgba(102, 102, 255, 0.05)' }} content={<CustomTooltip />} />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar name="Receitas" dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    <Bar name="Despesas" dataKey="expense" fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="report-card">
              <div className="report-card-title">Ranking de Gastos ({year})</div>
              
              {rankingData.length === 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                  Nenhuma despesa registrada.
                </div>
              ) : (
                <div className="ranking-list">
                  {rankingData.map((cat, index) => (
                    <div key={index} className="ranking-item">
                      <div className="ranking-left">
                        <div className={`ranking-number top-${index + 1}`}>{index + 1}</div>
                        <div className="ranking-cat-color" style={{ backgroundColor: cat.color }} />
                        <div className="ranking-cat-name">{cat.category_name}</div>
                      </div>
                      <div className="ranking-amount privacy-blur">{formatCurrency(cat.amount)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </MainLayout>
  );
};

export default Reports;
