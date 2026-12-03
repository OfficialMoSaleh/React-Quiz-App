import React, { useContext, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Form from '../../components/Form/Form';
import QuizArea from '../QuizArea/QuizArea';
import quizContext from '../../context/quizContext';
import { getCategoriesForLang } from '../../components/TriviaQuizData';
import { formatDurationLocalized } from '../../i18n/translations';

const Home = () => {
  const {
    lang,
    t,
    status,
    error,
    startQuiz,
    startRandomQuiz,
    playerName,
    setPlayerName,
    instantFeedback,
    setInstantFeedback,
    stats,
    incomingChallenge,
    acceptIncomingChallenge,
    dismissChallenge,
  } = useContext(quizContext);

  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    difficulty: '',
    type: '',
  });
  const [challengeNameErr, setChallengeNameErr] = useState('');

  const quickDomains = useMemo(
    () => getCategoriesForLang(lang).slice(0, 9),
    [lang]
  );

  const handleAcceptChallenge = (e) => {
    e.preventDefault();
    if ((playerName || '').trim().length < 2) {
      setChallengeNameErr(t.valNameRequired);
      return;
    }
    setChallengeNameErr('');
    acceptIncomingChallenge();
  };

  if (status === 'loading') {
    return (
      <div className="page-shell">
        <div className="loader-wrap">
          <div className="pulse-spinner" />
          <div>
            <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.3rem' }}>
              {t.loadingTitle}
            </h2>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>
              {t.loadingSubtitle}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'active' || status === 'finished') {
    return <QuizArea />;
  }

  return (
    <div className="page-shell">
      {incomingChallenge && (
        <motion.form
          onSubmit={handleAcceptChallenge}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{
            padding: '1.45rem 1.75rem',
            marginBottom: '1.4rem',
            borderColor: 'var(--accent)',
            background:
              'linear-gradient(135deg, var(--accent-soft), var(--bg-card))',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div style={{ flex: '1 1 320px' }}>
              <span className="badge-tag" style={{ marginBottom: '0.45rem' }}>
                {t.challengeBannerBadge}
              </span>
              <h2 style={{ margin: '0.2rem 0 0.3rem', fontSize: '1.2rem' }}>
                {t.challengeBannerTitle(
                  incomingChallenge.challengerName,
                  incomingChallenge.challengerPct
                )}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                }}
              >
                {t.challengeBannerMeta(
                  incomingChallenge.rawQuestions.length,
                  formatDurationLocalized(
                    incomingChallenge.challengerTime,
                    lang
                  )
                )}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                gap: '0.65rem',
                flex: '1 1 320px',
                justifyContent: 'flex-end',
              }}
            >
              <div style={{ flex: '1 1 180px', minWidth: '170px' }}>
                <input
                  type="text"
                  className={`modern-input ${
                    challengeNameErr ? 'input-invalid' : ''
                  }`}
                  placeholder={t.playerNamePlaceholder}
                  maxLength={26}
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    if (e.target.value.trim().length >= 2) {
                      setChallengeNameErr('');
                    }
                  }}
                />
                {challengeNameErr && (
                  <span className="field-error-msg">{challengeNameErr}</span>
                )}
              </div>

              <button type="submit" className="btn-modern btn-primary-gradient">
                {t.acceptChallengeBtn}
              </button>

              <button
                type="button"
                className="btn-modern btn-secondary-soft"
                onClick={dismissChallenge}
              >
                {t.dismissChallengeBtn}
              </button>
            </div>
          </div>
        </motion.form>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="error-banner"
        >
          <span
            style={{
              color: 'var(--danger)',
              fontWeight: 600,
              fontSize: '0.92rem',
              flex: '1 1 280px',
            }}
          >
            {error}
          </span>
          <button
            type="button"
            className="btn-modern btn-secondary-soft"
            style={{ padding: '0.5rem 0.95rem', fontSize: '0.85rem' }}
            onClick={() => {
              if ((playerName || '').trim().length < 2) {
                const nameInput = document.getElementById('playerName');
                if (nameInput) nameInput.focus();
                return;
              }
              startRandomQuiz(10);
            }}
          >
            {t.playOfflineBtn}
          </button>
        </motion.div>
      )}

      <motion.div
        className="home-bento-grid"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32 }}
      >
        <aside className="home-side-panel">
          <div className="glass-card hero-showcase-card">
            <h1 className="hero-title" style={{ marginTop: 0 }}>
              {t.heroTitlePrefix}
              <span className="brand-gradient">{t.heroTitleHighlight}</span>
            </h1>
            <p className="hero-subtitle">{t.heroSubtitle}</p>
          </div>

          <div className="stats-bento-grid">
            <div
              className="stat-mini-card"
              style={{ borderInlineStart: '3px solid var(--accent)' }}
            >
              <div
                className="stat-mini-value"
                style={{ color: 'var(--accent)' }}
              >
                {stats.totalGames}
              </div>
              <div className="stat-mini-label">{t.statCompleted}</div>
            </div>

            <div
              className="stat-mini-card"
              style={{ borderInlineStart: '3px solid var(--brand-gold)' }}
            >
              <div
                className="stat-mini-value"
                style={{ color: 'var(--brand-gold)' }}
              >
                {stats.bestScore}%
              </div>
              <div className="stat-mini-label">{t.statBest}</div>
            </div>

            <div
              className="stat-mini-card"
              style={{ borderInlineStart: '3px solid var(--success)' }}
            >
              <div
                className="stat-mini-value"
                style={{ color: 'var(--success)' }}
              >
                {stats.avgScore}%
              </div>
              <div className="stat-mini-label">{t.statAccuracy}</div>
            </div>
          </div>

          <div className="glass-card quick-domains-card">
            <div className="quick-domains-header">
              <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                {t.quickPickDomainsTitle}
              </span>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {t.quickPickDomainsHint}
              </span>
            </div>
            <div className="domain-chips-wrap">
              {quickDomains.map((dom) => (
                <button
                  key={dom.value}
                  type="button"
                  className={`domain-chip-btn ${
                    String(formData.category) === String(dom.value)
                      ? 'active'
                      : ''
                  }`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, category: dom.value }))
                  }
                >
                  {dom.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="glass-card setup-card">
          <div className="setup-card-header">
            <h2 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 800 }}>
              {t.setupCardTitle}
            </h2>
            <span
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
              }}
            >
              {t.setupCardBadge}
            </span>
          </div>

          <Form
            lang={lang}
            t={t}
            formData={formData}
            setFormData={setFormData}
            playerName={playerName}
            setPlayerName={setPlayerName}
            instantFeedback={instantFeedback}
            setInstantFeedback={setInstantFeedback}
            onValidatedSubmit={startQuiz}
            onFullRandomStart={startRandomQuiz}
          />
        </section>
      </motion.div>
    </div>
  );
};

export default Home;
