import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import api from '../services/api';
import { 
  ChevronLeft, ChevronRight, Wallet, ArrowUpRight, ArrowDownRight, Tag 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import './dashboard.css';
import './transactions.css';
import './insights.css';

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

const formatDate = (dateString) => {
  const [y, m, d] = dateString.split('-');
  return `${d}/${m}`;
};

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  
  const [summary, setSummary] = useState({ total_balance: 0, income: 0, expense: 0 });
  const [lineData, setLineData] = useState([]);
  const [donutData, setDonutData] = useState([]);
  const [recentTx, setRecentTx] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // New features
  const [insights, setInsights] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [calendarData, setCalendarData] = useState([]);
  const [forecastData, setForecastData] = useState([]);

  const [currentDate, setCurrentDate] = useState(new Date());
  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = { month, year };
      
      const [sumRes, lineRes, donutRes, txRes, catRes, insRes, budRes, calRes, foreRes] = await Promise.all([
        api.get('/api/dashboard/summary', { params }),
        api.get('/api/dashboard/line-chart', { params }),
        api.get('/api/dashboard/donut-chart', { params }),
        api.get('/api/transactions', { params }),
        api.get('/api/categories'),
        api.get('/api/insights/tips', { params }),
        api.get('/api/insights/budgets', { params }),
        api.get('/api/insights/calendar', { params }),
        api.get('/api/insights/forecast', { params }),
      ]);

      setSummary(sumRes.data);
      setLineData(lineRes.data);
      setDonutData(donutRes.data);
      setRecentTx(txRes.data.slice(0, 5));
      setCategories(catRes.data);
      setInsights(insRes.data);
      setBudgets(budRes.data);
      setCalendarData(calRes.data);
      setForecastData(foreRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [month, year]);

  const prevMonth = () => setCurrentDate(new Date(year, month - 2, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month, 1));

  const today = new Date();

  // Calendar helper: first day of the month (0=Sun, 1=Mon, etc.)
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay();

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
          <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold' }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ margin: 0, color: p.color, fontSize: '0.875rem' }}>
              {p.name}: {formatCurrency(p.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <MainLayout title="Dashboard Principal">
      <div className="dashboard-grid animate-slide-up">
        
        {/* Month Selector */}
        <div className="transactions-controls" style={{ marginBottom: 0 }}>
          <div className="month-selector">
            <button onClick={prevMonth}><ChevronLeft size={18} /></button>
            <span>{MONTHS[month - 1]} {year}</span>
            <button onClick={nextMonth}><ChevronRight size={18} /></button>
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Carregando dados...</p>
        ) : (
          <>
            {/* Orbe Insights */}
            {insights.length > 0 && (
              <div className="insights-row">
                {insights.map((ins, i) => (
                  <div key={i} className={`insight-card ${ins.type}`}>
                    <div className="insight-icon">{ins.icon}</div>
                    <div className="insight-text">
                      <h4>{ins.title}</h4>
                      <p>{ins.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Summary Cards */}
            <div className="summary-cards">
              <div className="summary-card">
                <div className="summary-icon" style={{ background: 'linear-gradient(135deg, #6666FF, #5252E0)' }}>
                  <Wallet size={24} />
                </div>
                <div className="summary-info">
                  <div className="summary-label">Saldo Total</div>
                  <div className="summary-value privacy-blur">{formatCurrency(summary.total_balance)}</div>
                </div>
              </div>
              
              <div className="summary-card">
                <div className="summary-icon" style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
                  <ArrowUpRight size={24} />
                </div>
                <div className="summary-info">
                  <div className="summary-label">Receitas no Mês</div>
                  <div className="summary-value privacy-blur" style={{ color: 'var(--success)' }}>
                    {formatCurrency(summary.income)}
                  </div>
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-icon" style={{ background: 'linear-gradient(135deg, #EF4444, #DC2626)' }}>
                  <ArrowDownRight size={24} />
                </div>
                <div className="summary-info">
                  <div className="summary-label">Despesas no Mês</div>
                  <div className="summary-value privacy-blur">
                    {formatCurrency(summary.expense)}
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Area */}
            <div className="charts-grid">
              <div className="chart-card">
                <div className="chart-header">Evolução do Mês</div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} tickMargin={10} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `R$ ${v}`} axisLine={false} tickLine={false} width={80} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="income" name="Receitas" stroke="#10B981" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="expense" name="Despesas" stroke="#EF4444" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <div className="chart-header">Despesas por Categoria</div>
                <div className="chart-container" style={{ minHeight: '260px' }}>
                  {donutData.length === 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                      Nenhuma despesa neste mês
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={donutData} innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                          {donutData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
                {donutData.length > 0 && (
                  <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {donutData.slice(0, 4).map((entry, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: entry.color }} />
                          <span style={{ color: 'var(--text-primary)' }}>{entry.name}</span>
                        </div>
                        <span className="privacy-blur" style={{ fontWeight: 600 }}>{formatCurrency(entry.value)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Budget Bars + Forecast */}
            <div className="insights-bottom-grid">
              
              {/* Budget per Category */}
              <div className="budgets-card">
                <div className="budgets-title">Orçamento por Categoria</div>
                {budgets.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    Defina um orçamento mensal nas suas categorias de despesa para acompanhar aqui.
                  </p>
                ) : (
                  budgets.map((b, i) => (
                    <div key={i} className="budget-item">
                      <div className="budget-item-header">
                        <div className="budget-item-left">
                          <div className="budget-dot" style={{ backgroundColor: b.color }} />
                          <span className="budget-name">{b.category_name}</span>
                        </div>
                        <span className="budget-values privacy-blur">
                          {formatCurrency(b.spent)} / {formatCurrency(b.budget)}
                        </span>
                      </div>
                      <div className="budget-bar-bg">
                        <div className={`budget-bar-fill ${b.status}`} style={{ width: `${b.percentage}%` }} />
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Cash Flow Forecast */}
              <div className="forecast-card">
                <div className="forecast-title">Previsão de Saldo</div>
                <div className="forecast-chart-container">
                  {forecastData.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>Sem dados suficientes para previsão.</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={forecastData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `R$${v}`} axisLine={false} tickLine={false} width={70} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="actual" name="Real" stroke="#10B981" fill="rgba(16,185,129,0.15)" strokeWidth={2.5} connectNulls={false} dot={false} />
                        <Area type="monotone" dataKey="projected" name="Projetado" stroke="#6666FF" fill="rgba(102,102,255,0.1)" strokeWidth={2} strokeDasharray="6 3" connectNulls={false} dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

            </div>

            {/* Calendar + Recent Transactions */}
            <div className="insights-bottom-grid">

              {/* Financial Calendar */}
              <div className="calendar-card">
                <div className="calendar-title">Calendário Financeiro</div>
                <div className="calendar-grid">
                  {WEEKDAYS.map(w => (
                    <div key={w} className="calendar-weekday">{w}</div>
                  ))}
                  
                  {/* Empty cells before first day */}
                  {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                    <div key={`empty-${i}`} className="calendar-day empty" />
                  ))}
                  
                  {calendarData.map(d => {
                    const hasIncome = d.income > 0;
                    const hasExpense = d.expense > 0;
                    const isToday = today.getDate() === d.day && today.getMonth() + 1 === month && today.getFullYear() === year;
                    
                    let cls = 'calendar-day';
                    if (hasIncome && hasExpense) cls += ' has-both';
                    else if (hasIncome) cls += ' has-income';
                    else if (hasExpense) cls += ' has-expense';
                    if (isToday) cls += ' today';
                    
                    return (
                      <div key={d.day} className={cls} title={
                        (hasIncome ? `Receitas: ${formatCurrency(d.income)}\n` : '') +
                        (hasExpense ? `Despesas: ${formatCurrency(d.expense)}` : '') +
                        (d.has_subscription ? '\n📅 Assinatura' : '')
                      }>
                        <span className="calendar-day-number">{d.day}</span>
                        {d.has_subscription && <div className="calendar-sub-dot" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="recent-transactions">
                <div className="recent-transactions-header">
                  <h3>Últimas Transações</h3>
                  <Link to="/transactions" className="view-all-link">Ver todas</Link>
                </div>
                
                {recentTx.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem 0' }}>
                    Nenhuma transação recente
                  </p>
                ) : (
                  <div className="recent-list">
                    {recentTx.map(tx => {
                      const cat = categories.find(c => c.id === tx.category_id);
                      return (
                        <div key={tx.id} className="recent-item">
                          <div className="recent-item-left">
                            <div className="recent-item-icon" style={{ backgroundColor: cat?.color || '#6666FF' }}>
                              <Tag size={18} />
                            </div>
                            <div>
                              <div className="recent-item-desc">{tx.description}</div>
                              <div className="recent-item-cat">{cat?.name}</div>
                            </div>
                          </div>
                          <div className="recent-item-right">
                            <div className={`recent-item-val ${tx.type} privacy-blur`}>
                              {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                            </div>
                            <div className="recent-item-date">{formatDate(tx.date)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default Dashboard;
