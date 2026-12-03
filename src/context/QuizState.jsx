import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QuizContext from './quizContext';
import {
  getQuestionFingerprint,
  normalizeQuestions,
  pickNonRepeatingQuestions,
} from '../utils/quizHelpers';
import {
  addHistoryEntry,
  clearHistory,
  computeStats,
  loadApiToken,
  loadHistory,
  loadPrefs,
  loadSeenSet,
  markQuestionFingerprintSeen,
  saveApiToken,
  savePrefs,
} from '../utils/storage';
import {
  buildChallengeUrl,
  parseChallengeFromUrl,
} from '../utils/challengeLink';
import { insertGlobalScore } from '../utils/leaderboardApi';
import fallbackQuestions from '../data/fallbackQuestions';
import arabicQuestions from '../data/arabicQuestions';
import quizData, { getCategoryLabel } from '../components/TriviaQuizData';
import translations from '../i18n/translations';

const INITIAL_SCORE = {
  rightAnswers: 0,
  wrongAnswers: 0,
  skippedAnswers: 0,
};

function filterLocalBank(bank, { category, difficulty, type }) {
  let pool = [...bank];
  if (
    category &&
    category !== 'random' &&
    category !== 'any' &&
    category !== 'offline'
  ) {
    pool = pool.filter((q) => String(q.categoryId) === String(category));
  }
  if (difficulty && difficulty !== 'random' && difficulty !== 'any') {
    pool = pool.filter((q) => q.difficulty === difficulty);
  }
  if (type && type !== 'random' && type !== 'any') {
    pool = pool.filter((q) => q.type === type);
  }
  return pool;
}

async function ensureOpenTdbToken() {
  const cached = loadApiToken();
  if (cached) return cached;
  try {
    const res = await fetch('https://opentdb.com/api_token.php?command=request');
    const data = await res.json();
    if (data.response_code === 0 && data.token) {
      saveApiToken(data.token);
      return data.token;
    }
  } catch {
    // ignore offline
  }
  return '';
}

async function resetOpenTdbToken(token) {
  if (!token) return '';
  try {
    const res = await fetch(
      `https://opentdb.com/api_token.php?command=reset&token=${token}`
    );
    const data = await res.json();
    if (data.response_code === 0 && data.token) {
      saveApiToken(data.token);
      return data.token;
    }
  } catch {
    // ignore
  }
  saveApiToken('');
  return '';
}

const QuizState = ({ children }) => {
  const initialPrefs = useMemo(() => loadPrefs(), []);
  const initialChallenge = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseChallengeFromUrl(
            window.location.search,
            arabicQuestions,
            fallbackQuestions
          )
        : null,
    []
  );

  // Language & UI preferences
  const [lang, setLangState] = useState(
    initialChallenge?.lang || initialPrefs.lang || 'ar'
  );
  const [playerName, setPlayerNameState] = useState(
    initialPrefs.playerName || ''
  );
  const [muted, setMutedState] = useState(initialPrefs.muted);
  const [theme, setThemeState] = useState(initialPrefs.theme);
  const [instantFeedback, setInstantFeedbackState] = useState(
    initialPrefs.instantFeedback
  );

  // Challenge state (incoming from URL or active during head-to-head session)
  const [incomingChallenge, setIncomingChallenge] = useState(initialChallenge);
  const [activeChallenge, setActiveChallenge] = useState(null);

  const t = useMemo(() => translations[lang] || translations.ar, [lang]);

  // Quiz configuration & runtime state
  const [quizConfig, setQuizConfig] = useState({
    amount: '',
    category: '',
    difficulty: '',
    type: '',
  });
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(INITIAL_SCORE);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lifelines, setLifelines] = useState({ fiftyFifty: 1, freezeTime: 1 });
  const [answerList, setAnswerList] = useState([]);
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'active' | 'finished'
  const [error, setError] = useState(null);
  const [totalTimeTaken, setTotalTimeTaken] = useState(0);
  const [cloudSaveStatus, setCloudSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'

  // Local history & stats
  const [history, setHistory] = useState(() => loadHistory());
  const stats = useMemo(() => computeStats(history), [history]);

  const recordedRunRef = useRef(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', t.dir);
    document.title = t.pageTitle;
  }, [lang, t]);

  useEffect(() => {
    if (status === 'active' && questions[currentIndex]?.fingerprint) {
      markQuestionFingerprintSeen(questions[currentIndex].fingerprint);
    }
  }, [currentIndex, questions, status]);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'ar' ? 'en' : 'ar';
      savePrefs({ lang: next });
      return next;
    });
    setError(null);
  }, []);

  const setPlayerName = useCallback((name) => {
    setPlayerNameState(name);
    savePrefs({ playerName: name });
  }, []);

  const toggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev;
      savePrefs({ muted: next });
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      savePrefs({ theme: next });
      return next;
    });
  }, []);

  const setInstantFeedback = useCallback((val) => {
    setInstantFeedbackState(val);
    savePrefs({ instantFeedback: val });
  }, []);

  const getTimerSeconds = useCallback((difficulty) => {
    const normalized = difficulty === 'any' ? 'random' : difficulty;
    const item = quizData.difficulties.find((d) => d.value === normalized);
    return item ? item.timer : 25;
  }, []);

  const clearChallengeQueryParam = useCallback(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('challenge=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const dismissChallenge = useCallback(() => {
    setIncomingChallenge(null);
    setActiveChallenge(null);
    clearChallengeQueryParam();
  }, [clearChallengeQueryParam]);

  const launchQuestionSet = useCallback(
    (selectedRaw, nextConfig, challengeMeta = null) => {
      const normalizedList = normalizeQuestions(selectedRaw);
      const charges = normalizedList.length >= 15 ? 2 : 1;

      setQuizConfig({
        ...nextConfig,
        amount: normalizedList.length,
      });
      setActiveChallenge(challengeMeta);
      setError(null);
      setQuestions(normalizedList);
      setCurrentIndex(0);
      setScore(INITIAL_SCORE);
      setCurrentStreak(0);
      setBestStreak(0);
      setLifelines({ fiftyFifty: charges, freezeTime: charges });
      setAnswerList([]);
      setTotalTimeTaken(0);
      setCloudSaveStatus('idle');
      recordedRunRef.current = false;
      setStatus('active');
    },
    []
  );

  const acceptIncomingChallenge = useCallback(() => {
    if (!incomingChallenge) return false;
    if (incomingChallenge.lang !== lang) {
      setLangState(incomingChallenge.lang);
      savePrefs({ lang: incomingChallenge.lang });
    }
    const meta = {
      challengerName: incomingChallenge.challengerName,
      challengerPct: incomingChallenge.challengerPct,
      challengerTime: incomingChallenge.challengerTime,
    };
    launchQuestionSet(
      incomingChallenge.rawQuestions,
      {
        amount: incomingChallenge.rawQuestions.length,
        category: incomingChallenge.category,
        difficulty: incomingChallenge.difficulty,
        type: 'random',
      },
      meta
    );
    setIncomingChallenge(null);
    clearChallengeQueryParam();
    return true;
  }, [clearChallengeQueryParam, incomingChallenge, lang, launchQuestionSet]);

  const consumeLifeline = useCallback((key) => {
    setLifelines((prev) => {
      if (!prev[key] || prev[key] <= 0) return prev;
      return { ...prev, [key]: prev[key] - 1 };
    });
  }, []);

  const getShareableChallengeLink = useCallback(() => {
    const resolvedPlayer = (playerName || '').trim() || t.defaultPlayer;
    const pct =
      questions.length > 0
        ? (score.rightAnswers / questions.length) * 100
        : 0;
    return buildChallengeUrl({
      lang,
      challengerName: resolvedPlayer,
      challengerPct: pct,
      challengerTime: totalTimeTaken,
      category: quizConfig.category,
      difficulty: quizConfig.difficulty,
      questions,
    });
  }, [
    lang,
    playerName,
    questions,
    quizConfig.category,
    quizConfig.difficulty,
    score.rightAnswers,
    t.defaultPlayer,
    totalTimeTaken,
  ]);

  const startQuiz = useCallback(
    async (config) => {
      if ((playerName || '').trim().length < 2) {
        setError(t.valNameRequired);
        return false;
      }
      const cleanAmount = Math.min(
        50,
        Math.max(1, Number(config.amount) || 10)
      );
      const nextConfig = {
        amount: cleanAmount,
        category: config.category || 'random',
        difficulty: config.difficulty || 'random',
        type: config.type || 'random',
      };

      setError(null);
      setActiveChallenge(null);

      if (lang === 'ar') {
        const pool = filterLocalBank(arabicQuestions, nextConfig);
        if (pool.length === 0) {
          setError(t.errNotEnough);
          setStatus('idle');
          return false;
        }
        const nonRepeating = pickNonRepeatingQuestions(pool, cleanAmount);
        launchQuestionSet(nonRepeating, nextConfig, null);
        return true;
      }

      setStatus('loading');

      const localMatches = filterLocalBank(fallbackQuestions, nextConfig);

      const buildApiUrl = (token) => {
        const params = new URLSearchParams({ amount: String(cleanAmount) });
        if (nextConfig.category !== 'random' && nextConfig.category !== 'any') {
          params.set('category', nextConfig.category);
        }
        if (
          nextConfig.difficulty !== 'random' &&
          nextConfig.difficulty !== 'any'
        ) {
          params.set('difficulty', nextConfig.difficulty);
        }
        if (nextConfig.type !== 'random' && nextConfig.type !== 'any') {
          params.set('type', nextConfig.type);
        }
        if (token) {
          params.set('token', token);
        }
        return `https://opentdb.com/api.php?${params.toString()}`;
      };

      try {
        let token = await ensureOpenTdbToken();
        let response = await fetch(buildApiUrl(token));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        let data = await response.json();

        if ((data.response_code === 3 || data.response_code === 4) && token) {
          token = await resetOpenTdbToken(token);
          response = await fetch(buildApiUrl(token));
          data = await response.json();
        }

        if (
          data.response_code === 0 &&
          Array.isArray(data.results) &&
          data.results.length > 0
        ) {
          const seenSet = loadSeenSet();
          const freshApi = data.results.filter(
            (q) => !seenSet.has(getQuestionFingerprint(q.question))
          );
          // Put localMatches (which include rich curated explanations!) alongside freshApi
          const combinedPool = [...localMatches, ...freshApi];
          const chosen = pickNonRepeatingQuestions(
            combinedPool.length > 0 ? combinedPool : data.results,
            cleanAmount
          );
          launchQuestionSet(chosen, nextConfig, null);
          return true;
        }

        if (localMatches.length > 0) {
          const chosen = pickNonRepeatingQuestions(localMatches, cleanAmount);
          launchQuestionSet(chosen, nextConfig, null);
          return true;
        }

        setError(data.response_code === 5 ? t.errRateLimit : t.errNotEnough);
        setStatus('idle');
        return false;
      } catch {
        if (localMatches.length > 0) {
          const chosen = pickNonRepeatingQuestions(localMatches, cleanAmount);
          launchQuestionSet(chosen, nextConfig, null);
          return true;
        }
        setError(t.errNetwork);
        setStatus('idle');
        return false;
      }
    },
    [lang, launchQuestionSet, playerName, t]
  );

  const startRandomQuiz = useCallback(
    (overrideAmount = 10) => {
      if ((playerName || '').trim().length < 2) {
        setError(t.valNameRequired);
        return false;
      }
      const bank = lang === 'ar' ? arabicQuestions : fallbackQuestions;
      const chosen = pickNonRepeatingQuestions(bank, overrideAmount);
      launchQuestionSet(
        chosen,
        {
          amount: chosen.length,
          category: 'random',
          difficulty: 'random',
          type: 'random',
        },
        null
      );
      return true;
    },
    [lang, launchQuestionSet, playerName, t.valNameRequired]
  );

  const replaySameQuiz = useCallback(() => {
    startQuiz({
      amount: quizConfig.amount || 10,
      category: quizConfig.category || 'random',
      difficulty: quizConfig.difficulty || 'random',
      type: quizConfig.type || 'random',
    });
  }, [quizConfig, startQuiz]);

  const submitAnswer = useCallback(
    ({ selectedAnswer, timeSpent = 0 }) => {
      const currentQ = questions[currentIndex];
      if (!currentQ) return;

      markQuestionFingerprintSeen(currentQ.fingerprint);

      const isSkipped = selectedAnswer === null || selectedAnswer === '';
      const isCorrect = !isSkipped && selectedAnswer === currentQ.correctAnswer;

      const nextStreak = isCorrect ? currentStreak + 1 : 0;
      const nextBestStreak = Math.max(bestStreak, nextStreak);

      const nextScore = {
        rightAnswers: score.rightAnswers + (isCorrect ? 1 : 0),
        wrongAnswers: score.wrongAnswers + (!isSkipped && !isCorrect ? 1 : 0),
        skippedAnswers: score.skippedAnswers + (isSkipped ? 1 : 0),
      };

      const nextAnswerRecord = {
        id: currentQ.id,
        num: currentIndex + 1,
        question: currentQ.question,
        options: currentQ.options,
        categoryId: currentQ.categoryId,
        category: currentQ.category,
        difficulty: currentQ.difficulty,
        myAnswer: isSkipped ? null : selectedAnswer,
        rightAnswer: currentQ.correctAnswer,
        explanation: currentQ.explanation || '',
        isCorrect,
        isSkipped,
        timeSpent,
      };

      const nextAnswers = [...answerList, nextAnswerRecord];
      const nextTime = totalTimeTaken + timeSpent;

      setCurrentStreak(nextStreak);
      setBestStreak(nextBestStreak);
      setScore(nextScore);
      setAnswerList(nextAnswers);
      setTotalTimeTaken(nextTime);

      if (currentIndex + 1 >= questions.length) {
        setStatus('finished');
        if (!recordedRunRef.current) {
          recordedRunRef.current = true;
          const total = questions.length;
          const percentage =
            total > 0 ? (nextScore.rightAnswers / total) * 100 : 0;

          const runEntry = {
            playerName: (playerName || '').trim(),
            categoryId: quizConfig.category,
            category: getCategoryLabel(quizConfig.category, lang),
            difficulty: quizConfig.difficulty,
            lang,
            total,
            correct: nextScore.rightAnswers,
            wrong: nextScore.wrongAnswers,
            skipped: nextScore.skippedAnswers,
            bestStreak: nextBestStreak,
            percentage: Number(percentage.toFixed(1)),
            timeTaken: nextTime,
          };

          const updatedHistory = addHistoryEntry(runEntry);
          setHistory(updatedHistory);

          setCloudSaveStatus('saving');
          insertGlobalScore(runEntry)
            .then(() => setCloudSaveStatus('saved'))
            .catch(() => setCloudSaveStatus('error'));
        }
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
    },
    [
      answerList,
      bestStreak,
      currentIndex,
      currentStreak,
      lang,
      playerName,
      questions,
      quizConfig.category,
      quizConfig.difficulty,
      score,
      t.defaultPlayer,
      totalTimeTaken,
    ]
  );

  const resetToHome = useCallback(() => {
    setQuestions([]);
    setCurrentIndex(0);
    setScore(INITIAL_SCORE);
    setCurrentStreak(0);
    setBestStreak(0);
    setActiveChallenge(null);
    setAnswerList([]);
    setTotalTimeTaken(0);
    setError(null);
    setStatus('idle');
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory(clearHistory());
  }, []);

  return (
    <QuizContext.Provider
      value={{
        // Localization & Preferences
        lang,
        toggleLang,
        t,
        playerName,
        setPlayerName,
        muted,
        toggleMute,
        theme,
        toggleTheme,
        instantFeedback,
        setInstantFeedback,

        // Quiz state & Gamification
        quizConfig,
        questions,
        len: questions.length,
        currentIndex,
        score,
        currentStreak,
        bestStreak,
        lifelines,
        consumeLifeline,
        answerList,
        status,
        error,
        setError,
        totalTimeTaken,
        cloudSaveStatus,
        questionTimerSeconds: getTimerSeconds(quizConfig.difficulty),

        // Challenge a Friend
        incomingChallenge,
        activeChallenge,
        acceptIncomingChallenge,
        dismissChallenge,
        getShareableChallengeLink,

        // Actions
        startQuiz,
        startOfflineQuiz: startRandomQuiz,
        startRandomQuiz,
        submitAnswer,
        replaySameQuiz,
        resetToHome,

        // History & Leaderboard
        history,
        stats,
        clearHistory: handleClearHistory,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
};

export default QuizState;
