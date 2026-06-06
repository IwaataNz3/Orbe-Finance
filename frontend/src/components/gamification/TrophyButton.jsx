import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Trophy, X } from 'lucide-react';
import './gamification.css';

const AchievementsModal = ({ onClose }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/api/gamification');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="achievements-overlay" onClick={onClose}>
        <div className="achievements-modal" onClick={e => e.stopPropagation()}>
          <div className="achievements-modal-header">
            <h2>🏆 Conquistas</h2>
          </div>
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Carregando...
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="achievements-overlay" onClick={onClose}>
      <div className="achievements-modal" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="achievements-modal-header">
          <h2>🏆 Conquistas e Missões</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span className="achievements-counter">
              {data.unlocked_count}/{data.total_count}
            </span>
            <button className="modal-close-btn" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Missions */}
        <div className="missions-section">
          <h3>🎯 Missões Ativas</h3>
          {data.missions.map((mission, i) => {
            const percent = mission.target > 0 
              ? Math.min((mission.current / mission.target) * 100, 100) 
              : 0;
            return (
              <div key={i} className={`mission-card ${mission.completed ? 'completed' : ''}`}>
                <div className="mission-top">
                  <span className="mission-title">
                    {mission.completed ? '✅' : '⏳'} {mission.title}
                  </span>
                  <span className="mission-fraction">
                    {mission.current}/{mission.target}
                  </span>
                </div>
                <div className="mission-desc">{mission.description}</div>
                <div className="mission-bar-bg">
                  <div className="mission-bar-fill" style={{ width: `${percent}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Achievements */}
        <div className="achievements-section">
          <h3>🏅 Medalhas</h3>
          <div className="achievements-grid">
            {data.achievements.map(ach => (
              <div key={ach.key} className={`achievement-card ${ach.unlocked ? 'unlocked' : 'locked'}`}>
                <div className="achievement-icon">{ach.icon}</div>
                <div className="achievement-title">{ach.title}</div>
                <div className="achievement-desc">{ach.description}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

const TrophyButton = () => {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await api.get('/api/gamification');
        setCount(res.data.unlocked_count);
      } catch (err) {
        // silently fail
      }
    };
    fetchCount();
  }, []);

  return (
    <>
      <button className="trophy-btn" onClick={() => setOpen(true)} title="Conquistas">
        <Trophy size={20} />
        {count > 0 && <span className="trophy-badge">{count}</span>}
      </button>
      {open && <AchievementsModal onClose={() => setOpen(false)} />}
    </>
  );
};

export default TrophyButton;
