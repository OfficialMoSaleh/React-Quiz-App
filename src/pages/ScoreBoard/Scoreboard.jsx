import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import './Scoreboard.css';
import quizContext from '../../context/quizContext';
import { getCategoryLabel } from '../../components/TriviaQuizData';
import { formatDurationLocalized } from '../../i18n/translations';
import { generateCertificateImage } from '../../utils/certificateGenerator';
import BrandLogo from '../../components/BrandLogo/BrandLogo';

const Scoreboard = () => {
  const {
    lang,
    t,
    len,
    score,
    bestStreak,
    totalTimeTaken,
    cloudSaveStatus,
    playerName,
    quizConfig,
    theme,
    activeChallenge,
    getShareableChallengeLink,
    replaySameQuiz,
    resetToHome,
  } = useContext(quizContext);

  const [exporting, setExporting] = useState(false);
  const [copiedChallenge, setCopiedChallenge] = useState(false);

  const percentage = len > 0 ? (score.rightAnswers / len) * 100 : 0;
  const wrongPct = len > 0 ? (score.wrongAnswers / len) * 100 : 0;
  const skipPct = len > 0 ? (score.skippedAnswers / len) * 100 : 0;
  const roundedPct = Math.round(percentage);
  const avgSecPerItem = len > 0 ? (totalTimeTaken / len).toFixed(1) : '0.0';

  const getPerformanceTier = (pct) => {
    if (pct >= 90)
      return {
        ...t.tiers.gold,
        color: 'var(--success)',
        colorKey: 'success',
      };
    if (pct >= 70)
      return {
        ...t.tiers.silver,
        color: 'var(--accent)',
        colorKey: 'accent',
      };
    if (pct >= 50)
      return {
        ...t.tiers.bronze,
        color: 'var(--brand-gold)',
        colorKey: 'gold',
      };
    return {
      ...t.tiers.challenger,
      color: 'var(--danger)',
      colorKey: 'danger',
    };
  };

  const tier = getPerformanceTier(percentage);

  useEffect(() => {
    if (percentage >= 60) {
      confetti({
        particleCount: percentage >= 85 ? 105 : 65,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#d96b43', '#6b9e78', '#e5b162', '#f7f1e8'],
      });
    }
  }, [percentage]);

  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  const categoryLabel = getCategoryLabel(quizConfig.category, lang);
  const resolvedPlayer = (playerName || '').trim() || t.defaultPlayer;

  const handleCopyChallengeLink = async () => {
    try {
      const url = getShareableChallengeLink();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const temp = document.createElement('textarea');
        temp.value = url;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopiedChallenge(true);
      setTimeout(() => setCopiedChallenge(false), 3200);
    } catch {
      // ignore clipboard errors
    }
  };

  const captureScoreImage = async (mode = 'download') => {
    if (exporting) return;
    setExporting(true);
    try {
      const { dataUrl, blob } = await generateCertificateImage({
        lang,
        theme,
        t,
        playerName: resolvedPlayer,
        categoryLabel,
        tierLabel: tier.badge,
        tierTitle: tier.title,
        tierColorKey: tier.colorKey,
        percentage,
        totalQuestions: len,
        rightAnswers: score.rightAnswers,
        wrongAnswers: score.wrongAnswers,
        skippedAnswers: score.skippedAnswers,
        totalTimeTaken,
      });

      if (mode === 'share' && blob && navigator.canShare) {
        const file = new File(
          [blob],
          `nibras-certificate-${roundedPct}pct.png`,
          {
            type: 'image/png',
          }
        );
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: t.shareTitle,
            text: t.shareText(
              roundedPct,
              score.rightAnswers,
              len,
              categoryLabel
            ),
            files: [file],
          });
          setExporting(false);
          return;
        }
      }

      const link = document.createElement('a');
      link.download = `nibras-certificate-${roundedPct}pct.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // ignore user cancel
    } finally {
      setExporting(false);
    }
  };

  const renderHeadToHeadVerdict = () => {
    if (!activeChallenge) return null;
    const oppPct = activeChallenge.challengerPct;
    const oppName = activeChallenge.challengerName;
    const won = roundedPct > oppPct;
    const tied = roundedPct === oppPct;

    const bg = won
      ? 'var(--success-soft)'
      : tied
      ? 'var(--gold-soft)'
      : 'var(--accent-soft)';
    const color = won
      ? 'var(--success)'
      : tied
      ? 'var(--brand-gold)'
      : 'var(--accent)';
    const msg = won
      ? t.h2hWon(oppName, oppPct)
      : tied
      ? t.h2hTied(oppName, oppPct)
      : t.h2hLost(oppName, oppPct);

    return (
      <div
        style={{
          padding: '0.85rem 1rem',
          borderRadius: '14px',
          background: bg,
          border: `1px solid ${color}`,
          color,
          fontWeight: 800,
          fontSize: '0.88rem',
          textAlign: 'center',
        }}
      >
        {msg}
      </div>
    );
  };

  return (
    <motion.div
      className="scoreboard-bento-grid"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
    >
      <div className="scoreboard-capture-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
            marginBottom: '0.9rem',
          }}
        >
          <BrandLogo lang={lang} size={32} />
          <span className="badge-tag">{tier.badge}</span>
        </div>

        {(cloudSaveStatus === 'saving' || cloudSaveStatus === 'saved') && (
          <div style={{ marginBottom: '0.5rem' }}>
            <span
              className={`badge-tag ${
                cloudSaveStatus === 'saved' ? 'badge-easy' : ''
              }`}
            >
              {cloudSaveStatus === 'saved'
                ? t.scoreSavedCloud
                : t.scoreSavingCloud}
            </span>
          </div>
        )}

        <h1 className="score-grade-title">{tier.title}</h1>
        <p className="score-meta-line">
          <strong>{resolvedPlayer}</strong> • {categoryLabel} • {t.completedIn}{' '}
          <strong>{formatDurationLocalized(totalTimeTaken, lang)}</strong>
        </p>

        <div className="score-ring-container">
          <svg className="score-ring-svg" viewBox="0 0 172 172">
            <circle className="score-ring-bg" cx="86" cy="86" r={radius} />
            <motion.circle
              className="score-ring-progress"
              cx="86"
              cy="86"
              r={radius}
              stroke={tier.color}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          </svg>
          <div className="score-ring-inner">
            <span className="score-big-number" style={{ color: tier.color }}>
              {percentage.toFixed(0)}%
            </span>
            <span className="score-sub-caption">{t.finalScore}</span>
          </div>
        </div>

        <div className="score-breakdown-grid">
          <div className="score-tile">
            <div className="score-tile-val" style={{ color: 'var(--accent)' }}>
              {len}
            </div>
            <div className="score-tile-lbl">{t.totalQuestions}</div>
          </div>

          <div className="score-tile">
            <div className="score-tile-val" style={{ color: 'var(--success)' }}>
              {score.rightAnswers}
            </div>
            <div className="score-tile-lbl">{t.correct}</div>
          </div>

          <div className="score-tile">
            <div className="score-tile-val" style={{ color: 'var(--danger)' }}>
              {score.wrongAnswers}
            </div>
            <div className="score-tile-lbl">{t.wrong}</div>
          </div>

          <div className="score-tile">
            <div
              className="score-tile-val"
              style={{ color: 'var(--brand-gold)' }}
            >
              {score.skippedAnswers}
            </div>
            <div className="score-tile-lbl">{t.skipped}</div>
          </div>
        </div>
      </div>

      <aside className="glass-card scoreboard-side-hub">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800 }}>
            {t.actionHubTitle}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {bestStreak >= 2 && (
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  color: 'var(--brand-gold)',
                }}
              >
                {t.bestStreakLabel}: {bestStreak}
              </span>
            )}
            <span
              style={{
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
              }}
            >
              {t.avgSpeedLabel}: {avgSecPerItem}
              {lang === 'ar' ? ' ث' : 's'}
            </span>
          </div>
        </div>

        {renderHeadToHeadVerdict()}

        <div>
          <div
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: 'var(--text-muted)',
              marginBottom: '0.5rem',
            }}
          >
            {t.accuracyBarLabel}
          </div>
          <div className="accuracy-segmented-track">
            {percentage > 0 && (
              <div
                style={{
                  width: `${percentage}%`,
                  background: 'var(--success)',
                }}
              />
            )}
            {wrongPct > 0 && (
              <div
                style={{
                  width: `${wrongPct}%`,
                  background: 'var(--danger)',
                }}
              />
            )}
            {skipPct > 0 && (
              <div
                style={{
                  width: `${skipPct}%`,
                  background: 'var(--brand-gold)',
                }}
              />
            )}
          </div>
        </div>

        <div className="scoreboard-actions-grid">
          <Link
            to="/review"
            className="btn-modern btn-primary-gradient span-full"
          >
            {t.reviewAnswersBtn}
          </Link>

          <button
            type="button"
            className="btn-modern btn-sage-soft span-full"
            onClick={handleCopyChallengeLink}
          >
            {copiedChallenge ? t.challengeCopiedBtn : t.challengeFriendBtn}
          </button>

          <button
            type="button"
            className="btn-modern btn-secondary-soft"
            onClick={replaySameQuiz}
          >
            {t.playAgainBtn}
          </button>

          <button
            type="button"
            className="btn-modern btn-secondary-soft"
            disabled={exporting}
            onClick={() => captureScoreImage('download')}
          >
            {exporting ? t.savingPngBtn : t.savePngBtn}
          </button>

          {typeof navigator !== 'undefined' && navigator.canShare && (
            <button
              type="button"
              className="btn-modern btn-secondary-soft span-full"
              disabled={exporting}
              onClick={() => captureScoreImage('share')}
            >
              {t.shareBtn}
            </button>
          )}

          <Link to="/leaderboard" className="btn-modern btn-secondary-soft">
            {t.leaderboard}
          </Link>

          <button
            type="button"
            className="btn-modern btn-secondary-soft"
            onClick={resetToHome}
          >
            {t.newQuizBtn}
          </button>
        </div>
      </aside>
    </motion.div>
  );
};

export default Scoreboard;
