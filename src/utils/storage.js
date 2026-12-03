const KEYS = {
  HISTORY: 'nibras_history_v1',
  PREFS: 'nibras_prefs_v1',
  SEEN: 'nibras_seen_questions_v1',
  API_TOKEN: 'nibras_opentdb_token_v1',
};

const DEFAULT_PREFS = {
  lang: 'ar',
  playerName: '',
  muted: false,
  theme: 'dark',
  instantFeedback: true,
};

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(KEYS.PREFS);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(partial) {
  try {
    const next = { ...loadPrefs(), ...partial };
    localStorage.setItem(KEYS.PREFS, JSON.stringify(next));
    return next;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function loadSeenSet() {
  try {
    const raw = localStorage.getItem(KEYS.SEEN);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveSeenSet(seenSet) {
  try {
    const arr = Array.from(seenSet).slice(-3000);
    localStorage.setItem(KEYS.SEEN, JSON.stringify(arr));
  } catch {
    // ignore storage quota errors
  }
}

export function markQuestionFingerprintSeen(fp) {
  if (!fp) return;
  const set = loadSeenSet();
  if (!set.has(fp)) {
    set.add(fp);
    saveSeenSet(set);
  }
}

export function loadApiToken() {
  try {
    return localStorage.getItem(KEYS.API_TOKEN) || '';
  } catch {
    return '';
  }
}

export function saveApiToken(token) {
  try {
    if (token) {
      localStorage.setItem(KEYS.API_TOKEN, token);
    } else {
      localStorage.removeItem(KEYS.API_TOKEN);
    }
  } catch {
    // ignore
  }
}

export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addHistoryEntry(entry) {
  try {
    const history = loadHistory();
    const record = {
      id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      ...entry,
    };
    const updated = [record, ...history].slice(0, 50);
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEYS.HISTORY);
  } catch {
    // ignore
  }
  return [];
}

export function computeStats(history = []) {
  if (!history.length) {
    return {
      totalGames: 0,
      bestScore: 0,
      avgScore: 0,
      totalCorrect: 0,
      totalQuestions: 0,
    };
  }

  const totalGames = history.length;
  const bestScore = Math.max(...history.map((h) => h.percentage || 0));
  const avgScore =
    history.reduce((acc, h) => acc + (h.percentage || 0), 0) / totalGames;
  const totalCorrect = history.reduce((acc, h) => acc + (h.correct || 0), 0);
  const totalQuestions = history.reduce((acc, h) => acc + (h.total || 0), 0);

  return {
    totalGames,
    bestScore: Math.round(bestScore),
    avgScore: Math.round(avgScore),
    totalCorrect,
    totalQuestions,
  };
}
