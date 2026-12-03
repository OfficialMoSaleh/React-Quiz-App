import React, { useContext, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import quizContext from '../../context/quizContext';
import ReviewAnswerBox from '../../components/ReviewAnswerBox/ReviewAnswerBox';

const ReviewAnswer = () => {
  const { t, answerList, replaySameQuiz, resetToHome } =
    useContext(quizContext);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const filters = useMemo(
    () => [
      { key: 'all', label: t.filterAll },
      { key: 'correct', label: t.filterCorrect },
      { key: 'wrong', label: t.filterWrong },
      { key: 'skipped', label: t.filterSkipped },
    ],
    [t]
  );

  const counts = useMemo(
    () => ({
      all: answerList.length,
      correct: answerList.filter((a) => a.isCorrect).length,
      wrong: answerList.filter((a) => !a.isCorrect && !a.isSkipped).length,
      skipped: answerList.filter((a) => a.isSkipped).length,
    }),
    [answerList]
  );

  const filteredList = useMemo(() => {
    if (filter === 'correct') return answerList.filter((a) => a.isCorrect);
    if (filter === 'wrong')
      return answerList.filter((a) => !a.isCorrect && !a.isSkipped);
    if (filter === 'skipped') return answerList.filter((a) => a.isSkipped);
    return answerList;
  }, [answerList, filter]);

  if (!answerList.length) {
    return (
      <div className="page-shell">
        <div
          className="glass-card"
          style={{ padding: '2.5rem', textAlign: 'center' }}
        >
          <h2 style={{ marginTop: 0 }}>{t.noReviewTitle}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            {t.noReviewDesc}
          </p>
          <Link to="/" className="btn-modern btn-primary-gradient">
            {t.startAQuizBtn}
          </Link>
        </div>
      </div>
    );
  }

  const handlePlayAgain = () => {
    replaySameQuiz();
    navigate('/');
  };

  const handleNewQuiz = () => {
    resetToHome();
    navigate('/');
  };

  return (
    <div className="page-shell">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.35rem',
          }}
        >
          <div>
            <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.65rem' }}>
              {t.reviewTitle}
            </h1>
            <p
              style={{
                margin: 0,
                color: 'var(--text-muted)',
                fontSize: '0.92rem',
              }}
            >
              {t.reviewSubtitle}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <Link to="/" className="btn-modern btn-secondary-soft">
              {t.scoreboardBtn}
            </Link>
            <button
              type="button"
              className="btn-modern btn-secondary-soft"
              onClick={handlePlayAgain}
            >
              {t.playAgainBtn}
            </button>
            <button
              type="button"
              className="btn-modern btn-primary-gradient"
              onClick={handleNewQuiz}
            >
              {t.newQuizBtn}
            </button>
          </div>
        </div>

        <div
          className="preset-pills"
          style={{ marginBottom: '1.35rem' }}
          role="tablist"
        >
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`preset-pill ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label} ({counts[f.key]})
            </button>
          ))}
        </div>

        {filteredList.length === 0 ? (
          <div
            className="glass-card"
            style={{
              padding: '2rem',
              textAlign: 'center',
              color: 'var(--text-muted)',
            }}
          >
            {t.noFilterMatch}
          </div>
        ) : (
          <div className="review-cards-grid">
            {filteredList.map((item) => (
              <ReviewAnswerBox key={item.id} item={item} />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ReviewAnswer;
