import { loadSeenSet, saveSeenSet } from './storage';

/**
 * Safely decodes HTML entities returned by OpenTDB (e.g. &quot;, &#039;, &amp;, &eacute;)
 */
export function decodeHtml(html) {
  if (!html || typeof html !== 'string') return '';
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
}

/**
 * Deterministic fingerprint for any question text (Arabic or English)
 * so the exact same question is never repeated across sessions.
 */
export function getQuestionFingerprint(questionText) {
  const clean = decodeHtml(questionText || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  let hash = 5381;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 33) ^ clean.charCodeAt(i);
  }
  return `q_${(hash >>> 0).toString(36)}_${clean.length}`;
}

/**
 * Immutable Fisher-Yates shuffle
 */
export function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deduplicates a pool of raw questions and selects `desiredAmount` prioritizing
 * 100% unseen questions first. Only recycles seen questions from THIS specific pool
 * if the user has already exhausted all unseen questions in this filter.
 */
export function pickNonRepeatingQuestions(rawPool = [], desiredAmount = 10) {
  // 1. Deduplicate raw pool by question fingerprint
  const uniqueMap = new Map();
  rawPool.forEach((item) => {
    const fp = getQuestionFingerprint(item.question);
    if (!uniqueMap.has(fp)) {
      uniqueMap.set(fp, { ...item, fingerprint: fp });
    }
  });

  const uniquePool = Array.from(uniqueMap.values());
  if (uniquePool.length === 0) return [];

  const targetCount = Math.min(desiredAmount, uniquePool.length);
  const seenSet = loadSeenSet();

  const unseen = [];
  const previouslySeen = [];

  uniquePool.forEach((item) => {
    if (seenSet.has(item.fingerprint)) {
      previouslySeen.push(item);
    } else {
      unseen.push(item);
    }
  });

  if (unseen.length >= targetCount) {
    return shuffleArray(unseen).slice(0, targetCount);
  }

  // Unseen in this specific pool is running out: take all remaining unseen first,
  // reset seen flags ONLY for this pool's previouslySeen items to begin a fresh cycle,
  // and top up without duplicating anything in the current quiz.
  previouslySeen.forEach((item) => seenSet.delete(item.fingerprint));
  saveSeenSet(seenSet);

  const remainingNeeded = targetCount - unseen.length;
  const recycledSlice = shuffleArray(previouslySeen).slice(0, remainingNeeded);

  return shuffleArray([...unseen, ...recycledSlice]);
}

/**
 * Normalizes raw question objects once upon selection:
 * decodes HTML entities and pre-shuffles options cleanly.
 */
export function normalizeQuestions(rawResults = []) {
  return rawResults.map((item, idx) => {
    const question = decodeHtml(item.question);
    const correctAnswer = decodeHtml(item.correct_answer);
    const incorrectAnswers = (item.incorrect_answers || []).map(decodeHtml);
    const fingerprint = item.fingerprint || getQuestionFingerprint(question);

    let options;
    if (item.type === 'boolean') {
      const isArabicBool =
        correctAnswer === 'صح' ||
        correctAnswer === 'خطأ' ||
        incorrectAnswers.includes('صح');
      options = isArabicBool ? ['صح', 'خطأ'] : ['True', 'False'];
    } else {
      options = shuffleArray([...incorrectAnswers, correctAnswer]);
    }

    return {
      id: `q-${idx}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fingerprint,
      bankRef: item.bankRef || null,
      categoryId: item.categoryId || null,
      category: decodeHtml(item.category || 'General Knowledge'),
      type: item.type || 'multiple',
      difficulty: item.difficulty || 'medium',
      question,
      correctAnswer,
      incorrectAnswers,
      options,
      explanation: item.explanation ? decodeHtml(item.explanation) : '',
    };
  });
}

export function playSound() {
  // Audio feedback removed per UI simplification
}
