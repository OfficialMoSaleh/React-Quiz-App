import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import quizContext from '../../context/quizContext';
import { formatDurationLocalized } from '../../i18n/translations';
import { getCategoryLabel } from '../../components/TriviaQuizData';
import { computeStats } from '../../utils/storage';
import {
  fetchGlobalScores,
  subscribeGlobalScores,
} from '../../utils/leaderboardApi';

const Leaderboard = () => {
  const { lang, t, playerName, resetToHome } = useContext(quizContext);

  const [viewFilter, setViewFilter] = useState('all'); // 'all' | 'top3'
  const [globalRuns, setGlobalRuns] = useState([]);
  const [loadingGlobal, setLoadingGlobal] = useState(true);
  const [globalErr, setGlobalErr] = useState(false);
  const navigate = useNavigate();

  const loadCloudBoard = useCallback(async () => {
    setLoadingGlobal(true);
    setGlobalErr(false);
    try {
      const rows = await fetchGlobalScores({ sortBy: 'top', limit: 100 });
      setGlobalRuns(rows);
    } catch {
      setGlobalErr(true);
    } finally {
      setLoadingGlobal(false);
    }
  }, []);

  useEffect(() => {
    loadCloudBoard();
  }, [loadCloudBoard]);

  // Realtime subscription for instant global leaderboard updates
  useEffect(() => {
    const unsubscribe = subscribeGlobalScores((newRow) => {
      setGlobalRuns((prev) => {
        if (prev.some((r) => r.id === newRow.id)) return prev;
        return [newRow, ...prev];
      });
    });
    return unsubscribe;
  }, []);

  const rankedRuns = useMemo(() => {
    const copy = [...globalRuns];
    return copy.sort((a, b) => {
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      if (b.correct !== a.correct) return b.correct - a.correct;
      return (a.timeTaken || 9999) - (b.timeTaken || 9999);
    });
  }, [globalRuns]);

  const displayedRuns = useMemo(
    () => (viewFilter === 'top3' ? rankedRuns.slice(0, 3) : rankedRuns),
    [rankedRuns, viewFilter]
  );

  const globalStats = useMemo(() => computeStats(rankedRuns), [rankedRuns]);

  const handleStartNew = () => {
    resetToHome();
    navigate('/');
  };

  const normalizedMe = (playerName || '').trim().toLowerCase();

  const getRankStyle = (idx) => {
    if (idx === 0) {
      return {
        background: 'var(--gold-soft)',
        color: 'var(--brand-gold)',
        border: '1px solid rgba(229, 177, 98, 0.4)',
      };
    }
    if (idx === 1) {
      return {
        background: 'var(--accent-soft)',
        color: 'var(--accent)',
        border: '1px solid rgba(217, 107, 67, 0.35)',
      };
    }
    if (idx === 2) {
      return {
        background: 'var(--success-soft)',
        color: 'var(--success)',
        border: '1px solid rgba(107, 158, 120, 0.35)',
      };
    }
    return {
      background: 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid transparent',
    };
  };

  return (
    <div className="page-shell">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.4rem',
          }}
        >
          <div>
            <span className="badge-tag">{t.hallOfFame}</span>
            <h1 style={{ margin: '0.4rem 0 0.2rem', fontSize: '1.75rem' }}>
              {t.leaderboardTitle}
            </h1>
            <p
              style={{
                margin: 0,
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
              }}
            >
              {t.leaderboardSubtitle}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-modern btn-secondary-soft"
              disabled={loadingGlobal}
              onClick={loadCloudBoard}
            >
              {t.refreshBoardBtn}
            </button>

            <button
              type="button"
              className="btn-modern btn-primary-gradient"
              onClick={handleStartNew}
            >
              {t.playQuizBtn}
            </button>
          </div>
        </div>

        <div className="leaderboard-kpis-grid">
          <div
            className="stat-mini-card"
            style={{ borderInlineStart: '3px solid var(--accent)' }}
          >
            <div
              className="stat-mini-value"
              style={{ color: 'var(--accent)' }}
            >
              {globalStats.totalGames}
            </div>
            <div className="stat-mini-label">{t.totalAttempts}</div>
          </div>

          <div
            className="stat-mini-card"
            style={{ borderInlineStart: '3px solid var(--brand-gold)' }}
          >
            <div
              className="stat-mini-value"
              style={{ color: 'var(--brand-gold)' }}
            >
              {globalStats.bestScore}%
            </div>
            <div className="stat-mini-label">{t.highestScore}</div>
          </div>

          <div
            className="stat-mini-card"
            style={{ borderInlineStart: '3px solid var(--success)' }}
          >
            <div
              className="stat-mini-value"
              style={{ color: 'var(--success)' }}
            >
              {globalStats.avgScore}%
            </div>
            <div className="stat-mini-label">{t.averageScore}</div>
          </div>

          <div
            className="stat-mini-card"
            style={{ borderInlineStart: '3px solid var(--text-secondary)' }}
          >
            <div className="stat-mini-value">
              {globalStats.totalCorrect}/{globalStats.totalQuestions}
            </div>
            <div className="stat-mini-label">{t.correctAnswersCount}</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.4rem' }}>
          {/* Only two tabs: All Players & Top 3 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1.15rem',
            }}
          >
            <div className="preset-pills" style={{ flex: '0 1 auto' }}>
              <button
                type="button"
                className={`preset-pill ${
                  viewFilter === 'all' ? 'active' : ''
                }`}
                onClick={() => setViewFilter('all')}
              >
                {t.globalBoardTab}
              </button>
              <button
                type="button"
                className={`preset-pill ${
                  viewFilter === 'top3' ? 'active' : ''
                }`}
                onClick={() => setViewFilter('top3')}
              >
                {t.topThreeTab}
              </button>
            </div>

            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {t.showingAttempts(displayedRuns.length)}
            </span>
          </div>

          {loadingGlobal ? (
            <div
              style={{
                padding: '2.5rem 1rem',
                textAlign: 'center',
                color: 'var(--text-muted)',
              }}
            >
              <div
                className="pulse-spinner"
                style={{
                  width: '40px',
                  height: '40px',
                  margin: '0 auto 0.85rem',
                }}
              />
              {t.loadingBoardMsg}
            </div>
          ) : globalErr ? (
            <div
              style={{
                padding: '2rem 1rem',
                textAlign: 'center',
                color: 'var(--danger)',
                fontWeight: 700,
              }}
            >
              <p style={{ margin: '0 0 1rem' }}>{t.boardErrorMsg}</p>
              <button
                type="button"
                className="btn-modern btn-secondary-soft"
                onClick={loadCloudBoard}
              >
                {t.refreshBoardBtn}
              </button>
            </div>
          ) : displayedRuns.length === 0 ? (
            <div style={{ padding: '2.5rem 1rem', textAlign: 'center' }}>
              <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.25rem' }}>
                {t.noScoresTitle}
              </h2>
              <p
                style={{
                  color: 'var(--text-muted)',
                  maxWidth: '420px',
                  margin: '0 auto 1.4rem',
                }}
              >
                {t.noScoresDesc}
              </p>
              <button
                type="button"
                className="btn-modern btn-primary-gradient"
                onClick={handleStartNew}
              >
                {t.startFirstChallenge}
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
              }}
            >
              {displayedRuns.map((run, idx) => {
                const scoreColor =
                  run.percentage >= 80
                    ? 'var(--success)'
                    : run.percentage >= 50
                    ? 'var(--brand-gold)'
                    : 'var(--danger)';

                const formattedDate = new Date(
                  run.createdAt
                ).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                const localizedCat = run.categoryId
                  ? getCategoryLabel(run.categoryId, lang)
                  : run.category;

                const isMe =
                  normalizedMe.length >= 2 &&
                  String(run.playerName || '')
                    .trim()
                    .toLowerCase() === normalizedMe;

                return (
                  <div
                    key={run.id}
                    className="leaderboard-row"
                    style={
                      isMe ? { borderColor: 'var(--accent)' } : undefined
                    }
                  >
                    <span
                      style={{
                        display: 'inline-grid',
                        placeItems: 'center',
                        width: '36px',
                        height: '32px',
                        borderRadius: '9px',
                        fontWeight: 800,
                        fontSize: '0.86rem',
                        ...getRankStyle(idx),
                      }}
                    >
                      #{idx + 1}
                    </span>

                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.97rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          flexWrap: 'wrap',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        <span>{run.playerName || t.defaultPlayer}</span>
                        {isMe && (
                          <span
                            className="badge-tag"
                            style={{
                              padding: '0.1rem 0.5rem',
                              fontSize: '0.7rem',
                            }}
                          >
                            {t.youBadge}
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: '0.79rem',
                          color: 'var(--text-muted)',
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '0.4rem',
                          marginTop: '0.15rem',
                        }}
                      >
                        <span>{localizedCat}</span>
                        <span>•</span>
                        <span>{formattedDate}</span>
                      </div>
                    </div>

                    <div
                      className="leaderboard-time-col"
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {formatDurationLocalized(run.timeTaken, lang)}
                    </div>

                    <div style={{ textAlign: 'end', whiteSpace: 'nowrap' }}>
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: '1.15rem',
                          color: scoreColor,
                        }}
                      >
                        {run.percentage}%
                      </div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          fontWeight: 600,
                        }}
                      >
                        {t.rightRatio(run.correct, run.total)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Leaderboard;
