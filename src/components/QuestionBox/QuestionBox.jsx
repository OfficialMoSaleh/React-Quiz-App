import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import './QuestionBox.css';
import quizContext from '../../context/quizContext';
import { shuffleArray } from '../../utils/quizHelpers';
import { getCategoryLabel } from '../TriviaQuizData';
import ConfirmModal from '../ConfirmModal/ConfirmModal';

const LATIN_KEYS = ['A', 'B', 'C', 'D'];

const QuestionBox = ({ questionData }) => {
  const {
    lang,
    t,
    currentIndex,
    len,
    score,
    currentStreak,
    lifelines,
    consumeLifeline,
    questionTimerSeconds,
    instantFeedback,
    submitAnswer,
    resetToHome,
  } = useContext(quizContext);

  const {
    question,
    options,
    category,
    categoryId,
    difficulty,
    type,
    correctAnswer,
  } = questionData;

  const [selectedAns, setSelectedAns] = useState(null);
  const [locked, setLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(questionTimerSeconds);
  const [freezeSeconds, setFreezeSeconds] = useState(0);
  const [usedFreezeOnItem, setUsedFreezeOnItem] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState([]);
  const [showExitModal, setShowExitModal] = useState(false);

  const freezeRef = useRef(0);
  const submittedRef = useRef(false);
  const elapsedTicksRef = useRef(0);

  const handleAdvance = useCallback(
    (answerValue, forcedTimeout = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      const elapsed = forcedTimeout
        ? questionTimerSeconds + (usedFreezeOnItem ? 15 : 0)
        : Math.min(
            questionTimerSeconds + 15,
            Math.max(1, elapsedTicksRef.current || 1)
          );
      submitAnswer({
        selectedAnswer: answerValue,
        timeSpent: elapsed,
      });
    },
    [questionTimerSeconds, submitAnswer, usedFreezeOnItem]
  );

  // Main clock + negative freeze countdown (-15 -> -1, then resumes original timeLeft)
  useEffect(() => {
    if (locked || showExitModal) return undefined;

    const interval = setInterval(() => {
      elapsedTicksRef.current += 1;

      if (freezeRef.current > 0) {
        freezeRef.current -= 1;
        setFreezeSeconds(freezeRef.current);
        return;
      }

      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAdvance(selectedAns, true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [handleAdvance, locked, selectedAns, showExitModal]);

  const handleSelectOption = useCallback(
    (option) => {
      if (locked || showExitModal || eliminatedOptions.includes(option)) return;
      setSelectedAns(option);

      if (instantFeedback) {
        setLocked(true);
      }
    },
    [eliminatedOptions, instantFeedback, locked, showExitModal]
  );

  const handleUse5050 = () => {
    if (
      locked ||
      options.length <= 2 ||
      eliminatedOptions.length > 0 ||
      lifelines.fiftyFifty <= 0
    ) {
      return;
    }
    const wrongPool = options.filter((opt) => opt !== correctAnswer);
    const toEliminate = shuffleArray(wrongPool).slice(0, 2);
    setEliminatedOptions(toEliminate);
    if (selectedAns && toEliminate.includes(selectedAns)) {
      setSelectedAns(null);
    }
    consumeLifeline('fiftyFifty');
  };

  const handleUseFreeze = () => {
    if (locked || usedFreezeOnItem || lifelines.freezeTime <= 0) return;
    freezeRef.current = 15;
    setFreezeSeconds(15);
    setUsedFreezeOnItem(true);
    consumeLifeline('freezeTime');
  };

  // Keyboard shortcuts (1-4 or A-D to pick option, Enter for next)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (showExitModal) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      const key = e.key.toUpperCase();

      const numIdx = ['1', '2', '3', '4'].indexOf(key);
      const alphaIdx = LATIN_KEYS.indexOf(key);
      const idx = numIdx !== -1 ? numIdx : alphaIdx;

      if (idx !== -1 && idx < options.length && !locked) {
        const chosen = options[idx];
        if (!eliminatedOptions.includes(chosen)) {
          e.preventDefault();
          handleSelectOption(chosen);
        }
      } else if (e.key === 'Enter' && selectedAns !== null) {
        e.preventDefault();
        handleAdvance(selectedAns);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    eliminatedOptions,
    handleAdvance,
    handleSelectOption,
    locked,
    options,
    selectedAns,
    showExitModal,
  ]);

  const isFreezing = freezeSeconds > 0;
  const timerStateClass = isFreezing
    ? 'frozen'
    : timeLeft <= 5
    ? 'critical'
    : timeLeft <= 10
    ? 'warning'
    : '';
  const diffClass =
    difficulty === 'easy'
      ? 'badge-easy'
      : difficulty === 'hard'
      ? 'badge-hard'
      : 'badge-medium';

  const displayCategory = categoryId
    ? getCategoryLabel(categoryId, lang)
    : category;
  const displayDifficulty = t.difficulties[difficulty] || difficulty;

  const getOptionStateClass = (opt) => {
    if (eliminatedOptions.includes(opt)) return 'eliminated';
    if (!instantFeedback || !locked) {
      return selectedAns === opt ? 'selected' : '';
    }
    if (opt === correctAnswer) return 'correct';
    if (opt === selectedAns && opt !== correctAnswer) return 'wrong';
    return '';
  };

  const can5050 =
    !locked &&
    options.length > 2 &&
    eliminatedOptions.length === 0 &&
    lifelines.fiftyFifty > 0;
  const canFreeze = !locked && !usedFreezeOnItem && lifelines.freezeTime > 0;

  const showSegments = len <= 30;
  const progressPercent = ((currentIndex + 1) / len) * 100;

  return (
    <>
      <div className="quiz-arena-grid">
        <div className="glass-card quiz-card">
          <div className="quiz-top-meta">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <span className="quiz-progress-label">
                {t.questionCounter(currentIndex + 1, len)}
              </span>
              <span className="badge-tag">{displayCategory}</span>
              <span className={`badge-tag ${diffClass}`}>
                {displayDifficulty}
              </span>
              {currentStreak >= 2 && (
                <motion.span
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="streak-pill"
                >
                  {t.streakLabel(currentStreak)}
                </motion.span>
              )}
            </div>

            <div
              className={`timer-pill mobile-only-timer ${timerStateClass}`}
              title={isFreezing ? t.timerFrozenLabel : t.remainingTime}
            >
              {isFreezing ? (
                <span>
                  <span dir="ltr">-{freezeSeconds}</span>
                  {lang === 'ar' ? ' ث' : 's'} • {t.timerFrozenLabel}
                </span>
              ) : (
                <span>
                  {timeLeft}
                  {lang === 'ar' ? ' ث' : 's'}
                </span>
              )}
            </div>
          </div>

          {showSegments ? (
            <div className="quiz-segments-bar" aria-hidden="true">
              {Array.from({ length: len }).map((_, segIdx) => {
                const cls =
                  segIdx < currentIndex
                    ? 'done'
                    : segIdx === currentIndex
                    ? 'current'
                    : '';
                return <span key={segIdx} className={`quiz-segment-dot ${cls}`} />;
              })}
            </div>
          ) : (
            <div
              style={{
                height: '7px',
                borderRadius: '999px',
                background: 'var(--bg-elevated)',
                overflow: 'hidden',
                marginBottom: '1.25rem',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${progressPercent}%`,
                  background: 'var(--accent)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          )}

          <div className="question-box-prompt">
            <h2 className="question-box-text">{question}</h2>
          </div>

          <div className="lifelines-bar">
            <span
              style={{
                fontSize: '0.79rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
              }}
            >
              {t.lifelinesTitle}:
            </span>
            <div className="lifelines-group">
              <button
                type="button"
                className="lifeline-chip"
                disabled={!can5050}
                onClick={handleUse5050}
                title={t.lifeline5050Hint}
              >
                <span>{t.lifeline5050}</span>
                <span className="lifeline-count">{lifelines.fiftyFifty}</span>
              </button>

              <button
                type="button"
                className="lifeline-chip"
                disabled={!canFreeze}
                onClick={handleUseFreeze}
                title={t.lifelineFreezeHint}
              >
                <span>{t.lifelineFreeze}</span>
                <span
                  className="lifeline-count"
                  style={{ background: 'var(--secondary-accent)' }}
                >
                  {lifelines.freezeTime}
                </span>
              </button>
            </div>
          </div>

          <div
            className={`options-grid ${
              type === 'boolean' ? 'boolean-grid' : ''
            }`}
          >
            {options.map((opt, idx) => {
              const isEliminated = eliminatedOptions.includes(opt);
              const stateClass = getOptionStateClass(opt);
              return (
                <motion.button
                  key={opt}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.18 }}
                  disabled={locked || isEliminated}
                  onClick={() => handleSelectOption(opt)}
                  className={`option-btn ${stateClass}`}
                >
                  <span className="option-left">
                    <span className="option-letter">{t.optionLetters[idx]}</span>
                    <span className="option-text-label">{opt}</span>
                  </span>

                  {instantFeedback && locked && opt === correctAnswer && (
                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 800,
                        color: 'var(--success)',
                        flexShrink: 0,
                      }}
                    >
                      {t.statusCorrect}
                    </span>
                  )}
                  {instantFeedback &&
                    locked &&
                    opt === selectedAns &&
                    opt !== correctAnswer && (
                      <span
                        style={{
                          fontSize: '0.76rem',
                          fontWeight: 800,
                          color: 'var(--danger)',
                          flexShrink: 0,
                        }}
                      >
                        {t.statusWrong}
                      </span>
                    )}
                </motion.button>
              );
            })}
          </div>

          <div className="quiz-footer-bar">
            <button
              type="button"
              className="btn-modern btn-danger-soft"
              style={{ padding: '0.65rem 1.15rem', fontSize: '0.88rem' }}
              onClick={() => setShowExitModal(true)}
            >
              {t.exitBtn}
            </button>

            <span className="keyboard-hint">
              {t.keyboardHintPrefix} <strong>{t.keyboardHintKeys}</strong>{' '}
              {t.keyboardHintMid} <strong>{t.keyboardHintEnter}</strong>{' '}
              {t.keyboardHintSuffix}
            </span>

            <button
              type="button"
              disabled={selectedAns === null}
              className="btn-modern btn-primary-gradient"
              style={{ padding: '0.72rem 1.55rem' }}
              onClick={() => handleAdvance(selectedAns)}
            >
              <span>{currentIndex + 1 >= len ? t.finishBtn : t.nextBtn}</span>
            </button>
          </div>
        </div>

        {/* Desktop Live Session Status Sidebar */}
        <aside className="glass-card quiz-hud-sidebar">
          <div
            style={{
              fontSize: '0.84rem',
              fontWeight: 800,
              color: 'var(--text-secondary)',
            }}
          >
            {t.liveHudTitle}
          </div>

          <div className={`hud-timer-box ${isFreezing ? 'frozen' : ''}`}>
            <div className={`hud-timer-digits ${timerStateClass}`}>
              {isFreezing ? (
                <>
                  <span dir="ltr">-{freezeSeconds}</span>
                  <small style={{ fontSize: '1rem', marginInlineStart: '0.2rem' }}>
                    {lang === 'ar' ? 'ث' : 's'}
                  </small>
                </>
              ) : (
                <>
                  {timeLeft}
                  <small style={{ fontSize: '1rem', marginInlineStart: '0.2rem' }}>
                    {lang === 'ar' ? 'ث' : 's'}
                  </small>
                </>
              )}
            </div>
            <div
              style={{
                fontSize: '0.76rem',
                color: isFreezing
                  ? 'var(--secondary-accent)'
                  : 'var(--text-muted)',
                marginTop: '0.25rem',
                fontWeight: 700,
              }}
            >
              {isFreezing
                ? t.pausedOriginalLabel(timeLeft)
                : t.remainingTime}
            </div>
          </div>

          <div className="hud-live-counters">
            <div className="hud-counter-tile">
              <div
                className="hud-counter-val"
                style={{ color: 'var(--success)' }}
              >
                {score.rightAnswers}
              </div>
              <div className="hud-counter-lbl">{t.correct}</div>
            </div>

            <div className="hud-counter-tile">
              <div
                className="hud-counter-val"
                style={{ color: 'var(--danger)' }}
              >
                {score.wrongAnswers + score.skippedAnswers}
              </div>
              <div className="hud-counter-lbl">{t.wrong}</div>
            </div>
          </div>

          {currentStreak >= 2 && (
            <div
              style={{
                padding: '0.62rem',
                borderRadius: '12px',
                background: 'var(--gold-soft)',
                border: '1px solid rgba(229, 177, 98, 0.35)',
                color: 'var(--brand-gold)',
                fontWeight: 800,
                fontSize: '0.84rem',
                textAlign: 'center',
              }}
            >
              {t.streakLabel(currentStreak)}
            </div>
          )}

          <button
            type="button"
            className="btn-modern btn-danger-soft"
            style={{ width: '100%', padding: '0.68rem' }}
            onClick={() => setShowExitModal(true)}
          >
            {t.exitBtn}
          </button>
        </aside>
      </div>

      <ConfirmModal
        isOpen={showExitModal}
        onClose={() => setShowExitModal(false)}
        onConfirm={resetToHome}
        variant="exit"
        title={t.modalExitTitle}
        description={t.modalExitDesc}
        statsSummary={t.modalExitStats(currentIndex, len, score.rightAnswers)}
        confirmLabel={t.modalExitConfirm}
        cancelLabel={t.modalStayCancel}
      />
    </>
  );
};

export default QuestionBox;
