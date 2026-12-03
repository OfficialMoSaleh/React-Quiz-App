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
import ConfirmModal from '../../components/ConfirmModal/ConfirmModal';

const Leaderboard = () => {
  const { lang, t, playerName, history, stats, clearHistory, resetToHome } =
    useContext(quizContext);

  const [scope, setScope] = useState('global'); // 'global' | 'local'
  const [sortBy, setSortBy] = useState('top'); // 'top' | 'recent'
  const [globalRuns, setGlobalRuns] = useState([]);
  const [loadingGlobal, setLoadingGlobal] = useState(true);
  const [globalErr, setGlobalErr] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const navigate = useNavigate();

  const loadCloudBoard = useCallback(async () => {
    setLoadingGlobal(true);
    setGlobalErr(false);
    try {
      const rows = await fetchGlobalScores({ sortBy, limit: 50 });
      setGlobalRuns(rows);
    } catch {
      setGlobalErr(true);
    } finally {
      setLoadingGlobal(false);
    }
  }, [sortBy]);

  useEffect(() => {
    if (scope === 'global') {
      loadCloudBoard();
    }
  }, [loadCloudBoard, scope]);

  // Realtime subscription for instant global leaderboard updates
  useEffect(() => {
    if (scope !== 'global') return undefined;
    const unsubscribe = subscribeGlobalScores((newRow) => {
      setGlobalRuns((prev) => {
        if (prev.some((r) => r.id === newRow.id)) return prev;
        return [newRow, ...prev].slice(0, 50);
      });
    });
    return unsubscribe;
  }, [scope]);

  const activeSource = scope === 'global' ? globalRuns : history;

  const sortedRuns = useMemo(() => {
    const copy = [...activeSource];
    if (sortBy === 'top') {
      return copy.sort((a, b) => {
        if (b.percentage !== a.percentage) return b.percentage - a.percentage;
        if (b.correct !== a.correct) return b.correct - a.correct;
        return (a.timeTaken || 9999) - (b.timeTaken || 9999);
      });
    }
    return copy.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [activeSource, sortBy]);

  const activeStats = useMemo(
    () => (scope === 'global' ? computeStats(globalRuns) : stats),
    [globalRuns, scope, stats]
  );

  const handleStartNew = () => {
    resetToHome();
    navigate('/');
  };

  const normalizedMe = (playerName || '').trim().toLowerCase();

  return (
    <>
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
              {scope === 'global' && (
                <button
                  type="button"
                  className="btn-modern btn-secondary-soft"
                  disabled={loadingGlobal}
                  onClick={loadCloudBoard}
                >
                  {t.refreshBoardBtn}
                </button>
              )}

              {scope === 'local' && history.length > 0 && (
                <button
                  type="button"
                  className="btn-modern btn-danger-soft"
                  onClick={() => setShowClearModal(true)}
                >
                  {t.clearHistoryBtn}
                </button>
              )}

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
                {activeStats.totalGames}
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
                {activeStats.bestScore}%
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
                {activeStats.avgScore}%
              </div>
              <div className="stat-mini-label">{t.averageScore}</div>
            </div>

            <div
              className="stat-mini-card"
              style={{ borderInlineStart: '3px solid var(--text-secondary)' }}
            >
              <div className="stat-mini-value">
                {activeStats.totalCorrect}/{activeStats.totalQuestions}
              </div>
              <div className="stat-mini-label">{t.correctAnswersCount}</div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.4rem' }}>
            {/* Scope & Sort Controls */}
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
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.85rem',
                  alignItems: 'center',
                }}
              >
                <div className="preset-pills" style={{ flex: '0 1 auto' }}>
                  <button
                    type="button"
                    className={`preset-pill ${
                      scope === 'global' ? 'active' : ''
                    }`}
                    onClick={() => setScope('global')}
                  >
                    {t.globalBoardTab}
                  </button>
                  <button
                    type="button"
                    className={`preset-pill ${
                      scope === 'local' ? 'active' : ''
                    }`}
                    onClick={() => setScope('local')}
                  >
                    {t.myDeviceTab}
                  </button>
                </div>

                <div className="preset-pills" style={{ flex: '0 1 auto' }}>
                  <button
                    type="button"
                    className={`preset-pill ${
                      sortBy === 'top' ? 'active' : ''
                    }`}
                    onClick={() => setSortBy('top')}
                  >
                    {t.topScoresTab}
                  </button>
                  <button
                    type="button"
                    className={`preset-pill ${
                      sortBy === 'recent' ? 'active' : ''
                    }`}
                    onClick={() => setSortBy('recent')}
                  >
                    {t.recentTab}
                  </button>
                </div>
              </div>

              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {t.showingAttempts(sortedRuns.length)}
              </span>
            </div>

            {scope === 'global' && loadingGlobal ? (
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
            ) : scope === 'global' && globalErr ? (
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
            ) : sortedRuns.length === 0 ? (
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
                {sortedRuns.map((run, idx) => {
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
                  const localizedDiff =
                    run.difficulty === 'any' || run.difficulty === 'random'
                      ? t.difficulties.mixed
                      : t.difficulties[run.difficulty] || run.difficulty;

                  const isTopThree = idx < 3 && sortBy === 'top';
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
                        isMe
                          ? { borderColor: 'var(--accent)' }
                          : undefined
                      }
                    >
                      <span
                        style={{
                          display: 'inline-grid',
                          placeItems: 'center',
                          width: '34px',
                          height: '30px',
                          borderRadius: '9px',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          background: isTopThree
                            ? 'var(--accent-soft)'
                            : 'transparent',
                          color: isTopThree
                            ? 'var(--accent)'
                            : 'var(--text-secondary)',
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
                          <span>{localizedDiff}</span>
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

      <ConfirmModal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        onConfirm={clearHistory}
        variant="danger"
        title={t.modalClearTitle}
        description={t.modalClearDesc}
        confirmLabel={t.modalClearConfirm}
        cancelLabel={t.modalCancel}
      />
    </>
  );
};

export default Leaderboard;
