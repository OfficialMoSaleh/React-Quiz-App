import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import quizData, { getCategoriesForLang } from '../TriviaQuizData';
import CustomSelect from '../CustomSelect/CustomSelect';

const Form = ({
  lang,
  t,
  formData,
  setFormData,
  playerName,
  setPlayerName,
  instantFeedback,
  setInstantFeedback,
  onValidatedSubmit,
  onFullRandomStart,
}) => {
  const categories = useMemo(() => getCategoriesForLang(lang), [lang]);
  const difficultyOptions = useMemo(
    () =>
      quizData.difficulties.map((diff) => ({
        value: diff.value,
        label: `${t.difficulties[diff.value]} (${diff.timer} ${t.secPerQuestion})`,
      })),
    [t]
  );
  const typeOptions = useMemo(
    () =>
      quizData.types.map((tp) => ({
        value: tp.value,
        label: t.types[tp.value],
      })),
    [t]
  );
  const [errors, setErrors] = useState({});
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (!formData.category) return;
    const exists = categories.some(
      (c) => String(c.value) === String(formData.category)
    );
    if (!exists) {
      setFormData((prev) => ({ ...prev, category: '' }));
    }
  }, [categories, formData.category, setFormData]);

  useEffect(() => {
    setErrors({});
  }, [lang]);

  useEffect(() => {
    if (formData.category) {
      setErrors((prev) => {
        if (!prev.category) return prev;
        const copy = { ...prev };
        delete copy.category;
        return copy;
      });
    }
  }, [formData.category]);

  const validateAll = () => {
    const nextErrors = {};
    const trimmedName = (playerName || '').trim();

    if (trimmedName.length < 2) {
      nextErrors.playerName = t.valNameRequired;
    } else if (trimmedName.length > 26) {
      nextErrors.playerName = t.valNameTooLong;
    }

    if (formData.amount === '' || formData.amount === null) {
      nextErrors.amount = t.valAmountRequired;
    } else if (formData.amount !== 'random') {
      const num = Number(formData.amount);
      if (!Number.isInteger(num) || num < 1 || num > 50) {
        nextErrors.amount = t.valAmountRange;
      }
    }

    if (!formData.category) {
      nextErrors.category = t.valCategoryRequired;
    }

    if (!formData.difficulty) {
      nextErrors.difficulty = t.valDifficultyRequired;
    }

    if (!formData.type) {
      nextErrors.type = t.valTypeRequired;
    }

    return nextErrors;
  };

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearFieldError(name);
  };

  const handleNameChange = (e) => {
    setPlayerName(e.target.value);
    if (e.target.value.trim().length >= 2) {
      clearFieldError('playerName');
    }
  };

  const handleSelectAmountPreset = (val) => {
    setFormData((prev) => ({ ...prev, amount: val }));
    clearFieldError('amount');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateAll();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShakeKey((k) => k + 1);
      return;
    }

    setErrors({});
    const resolvedAmount =
      formData.amount === 'random'
        ? Math.floor(Math.random() * 11) + 8
        : Number(formData.amount);

    onValidatedSubmit({
      amount: resolvedAmount,
      category: formData.category,
      difficulty: formData.difficulty,
      type: formData.type,
    });
  };

  const handleRandomModeClick = () => {
    const trimmedName = (playerName || '').trim();
    if (trimmedName.length < 2) {
      setErrors({ playerName: t.valNameRequired });
      setShakeKey((k) => k + 1);
      const nameInput = document.getElementById('playerName');
      if (nameInput) nameInput.focus();
      return;
    }
    if (trimmedName.length > 26) {
      setErrors({ playerName: t.valNameTooLong });
      setShakeKey((k) => k + 1);
      return;
    }

    setErrors({});
    setFormData({
      amount: 'random',
      category: 'random',
      difficulty: 'random',
      type: 'random',
    });
    const randomCount = Math.floor(Math.random() * 8) + 8;
    onFullRandomStart(randomCount);
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <motion.form
      key={shakeKey}
      noValidate
      onSubmit={handleFormSubmit}
      animate={hasErrors ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.34 }}
    >
      {hasErrors && (
        <div className="validation-summary-alert" role="alert">
          <span>{t.valSummaryBanner}</span>
        </div>
      )}

      <div className="form-grid">
        <div className="field-group">
          <label htmlFor="playerName" className="field-label">
            {t.playerNameLabel}
            <span className="required-star">*</span>
          </label>
          <input
            id="playerName"
            type="text"
            className={`modern-input ${errors.playerName ? 'input-invalid' : ''}`}
            placeholder={t.playerNamePlaceholder}
            maxLength={26}
            value={playerName}
            onChange={handleNameChange}
            aria-invalid={Boolean(errors.playerName)}
          />
          {errors.playerName && (
            <span className="field-error-msg">{errors.playerName}</span>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="amount" className="field-label">
            {t.numQuestionsLabel}
            <span className="required-star">*</span>
          </label>
          <div
            className={`amount-controls-row ${
              errors.amount ? 'pills-group-invalid' : ''
            }`}
          >
            <div className="preset-pills">
              {quizData.presets.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`preset-pill ${
                    formData.amount !== 'random' &&
                    formData.amount !== '' &&
                    Number(formData.amount) === num
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => handleSelectAmountPreset(num)}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                className={`preset-pill ${
                  formData.amount === 'random' ? 'active' : ''
                }`}
                onClick={() => handleSelectAmountPreset('random')}
              >
                {t.randomCountPill}
              </button>
            </div>
            <input
              id="amount"
              name="amount"
              type="number"
              min={1}
              max={50}
              placeholder={t.numInputPlaceholder}
              className={`modern-input amount-custom-input ${
                errors.amount ? 'input-invalid' : ''
              }`}
              value={formData.amount === 'random' ? '' : formData.amount}
              onChange={handleFieldChange}
              aria-invalid={Boolean(errors.amount)}
            />
          </div>
          {errors.amount && (
            <span className="field-error-msg">{errors.amount}</span>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="category" className="field-label">
            {t.categoryLabel}
            <span className="required-star">*</span>
          </label>
          <CustomSelect
            id="category"
            name="category"
            value={formData.category}
            options={categories}
            placeholder={t.selectDomainPlaceholder}
            hasError={Boolean(errors.category)}
            onChange={handleFieldChange}
          />
          {errors.category && (
            <span className="field-error-msg">{errors.category}</span>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="difficulty" className="field-label">
            {t.difficultyLabel}
            <span className="required-star">*</span>
          </label>
          <CustomSelect
            id="difficulty"
            name="difficulty"
            value={formData.difficulty}
            options={difficultyOptions}
            placeholder={t.selectDifficultyPlaceholder}
            hasError={Boolean(errors.difficulty)}
            onChange={handleFieldChange}
          />
          {errors.difficulty && (
            <span className="field-error-msg">{errors.difficulty}</span>
          )}
        </div>

        <div className="field-group" style={{ gridColumn: '1 / -1' }}>
          <label htmlFor="type" className="field-label">
            {t.questionTypeLabel}
            <span className="required-star">*</span>
          </label>
          <CustomSelect
            id="type"
            name="type"
            value={formData.type}
            options={typeOptions}
            placeholder={t.selectFormatPlaceholder}
            hasError={Boolean(errors.type)}
            onChange={handleFieldChange}
          />
          {errors.type && (
            <span className="field-error-msg">{errors.type}</span>
          )}
        </div>
      </div>

      <div className="mode-toggle-row">
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
            {t.instantFeedbackTitle}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {instantFeedback ? t.instantFeedbackOnDesc : t.instantFeedbackOffDesc}
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={instantFeedback}
          className={`switch-btn ${instantFeedback ? 'on' : ''}`}
          onClick={() => setInstantFeedback(!instantFeedback)}
        >
          <span className="switch-knob" />
        </button>
      </div>

      <div className="setup-actions-row">
        <button type="submit" className="btn-modern btn-primary-gradient">
          {t.startQuizBtn}
        </button>

        <button
          type="button"
          className="btn-modern btn-sage-soft"
          onClick={handleRandomModeClick}
          title={t.quickMixTitle}
        >
          {t.quickMixBtn}
        </button>
      </div>
    </motion.form>
  );
};

export default Form;
