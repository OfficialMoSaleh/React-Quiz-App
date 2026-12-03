import React, { useContext } from 'react';
import quizContext from '../../context/quizContext';
import { getCategoryLabel } from '../TriviaQuizData';

const ReviewAnswerBox = ({ item }) => {
  const { lang, t } = useContext(quizContext);
  const {
    num,
    question,
    options,
    category,
    categoryId,
    myAnswer,
    rightAnswer,
    explanation,
    isCorrect,
    isSkipped,
    timeSpent,
  } = item;

  const displayCategory = categoryId
    ? getCategoryLabel(categoryId, lang)
    : category;

  const statusBadge = isSkipped
    ? { label: t.statusSkipped, cls: 'badge-medium' }
    : isCorrect
      ? { label: t.statusCorrect, cls: 'badge-easy' }
      : { label: t.statusWrong, cls: 'badge-hard' };

  const resolvedExplanation =
    explanation || t.explanationFallback(rightAnswer, displayCategory);

  return (
    <div className="glass-card" style={{ padding: '1.4rem', minWidth: 0 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.6rem',
          marginBottom: '0.95rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontWeight: 800,
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            #{num}
          </span>
          <span className="badge-tag">{displayCategory}</span>
          <span className={`badge-tag ${statusBadge.cls}`}>
            {statusBadge.label}
          </span>
        </div>

        <span
          style={{
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            fontWeight: 700,
          }}
        >
          {timeSpent}
          {lang === 'ar' ? ' ث' : 's'}
        </span>
      </div>

      <h3
        style={{
          margin: '0 0 1.05rem',
          fontSize: '1.08rem',
          lineHeight: 1.5,
          fontWeight: 700,
        }}
      >
        {question}
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.58rem' }}>
        {options.map((opt, idx) => {
          const isRightOption = opt === rightAnswer;
          const isUserWrongPick =
            !isSkipped && opt === myAnswer && !isRightOption;

          let stateCls = '';
          if (isRightOption) stateCls = 'correct';
          else if (isUserWrongPick) stateCls = 'wrong';

          return (
            <div
              key={opt}
              className={`option-btn ${stateCls}`}
              style={{ cursor: 'default', flexWrap: 'wrap', minHeight: '54px' }}
            >
              <span className="option-left">
                <span className="option-letter">{t.optionLetters[idx]}</span>
                <span className="option-text-label">{opt}</span>
              </span>

              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {isRightOption && (
                  <span style={{ color: 'var(--success)' }}>
                    {opt === myAnswer ? t.yourPickCorrect : t.correctAnswerTag}
                  </span>
                )}
                {isUserWrongPick && (
                  <span style={{ color: 'var(--danger)' }}>
                    {t.yourPickWrong}
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: '1rem',
          padding: '0.85rem 1rem',
          borderRadius: '13px',
          background: 'var(--gold-soft)',
          borderInlineStart: '3px solid var(--brand-gold)',
          fontSize: '0.86rem',
          lineHeight: 1.6,
        }}
      >
        <strong
          style={{
            color: 'var(--brand-gold)',
            display: 'block',
            marginBottom: '0.15rem',
            fontSize: '0.8rem',
          }}
        >
          {t.explanationTitle}
        </strong>
        <span style={{ color: 'var(--text-secondary)' }}>
          {resolvedExplanation}
        </span>
      </div>
    </div>
  );
};

export default ReviewAnswerBox;
