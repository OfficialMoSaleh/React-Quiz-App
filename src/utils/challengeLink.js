/**
 * UTF-8 safe Base64URL encoder & decoder for serverless "Challenge a Friend" links.
 */
function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url) {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildChallengeUrl({
  lang = 'ar',
  challengerName = 'Player',
  challengerPct = 0,
  challengerTime = 0,
  category = 'random',
  difficulty = 'random',
  questions = [],
}) {
  const items = questions.map((q) => {
    if (q.bankRef) {
      return q.bankRef; // Ultra-compact reference e.g. 'ar:42' or 'en:15'
    }
    return {
      q: q.question,
      a: q.correctAnswer,
      i: q.incorrectAnswers || q.options.filter((o) => o !== q.correctAnswer),
      cat: q.category,
      d: q.difficulty,
      t: q.type,
    };
  });

  const payload = {
    v: 1,
    l: lang === 'en' ? 'en' : 'ar',
    n: String(challengerName || '').slice(0, 26),
    p: Math.round(challengerPct || 0),
    s: Math.round(challengerTime || 0),
    c: category || 'random',
    d: difficulty || 'random',
    items,
  };

  const encoded = toBase64Url(JSON.stringify(payload));
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?challenge=${encoded}`;
}

export function parseChallengeFromUrl(searchString, arabicBank = [], englishBank = []) {
  try {
    if (!searchString) return null;
    const params = new URLSearchParams(searchString);
    const token = params.get('challenge');
    if (!token) return null;

    const parsed = JSON.parse(fromBase64Url(token));
    if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) {
      return null;
    }

    const rawQuestions = [];
    parsed.items.forEach((entry) => {
      if (typeof entry === 'string') {
        const [prefix, idxStr] = entry.split(':');
        const idx = Number(idxStr);
        if (prefix === 'ar' && arabicBank[idx]) {
          rawQuestions.push(arabicBank[idx]);
        } else if (prefix === 'en' && englishBank[idx]) {
          rawQuestions.push(englishBank[idx]);
        }
      } else if (entry && entry.q && entry.a && Array.isArray(entry.i)) {
        rawQuestions.push({
          question: entry.q,
          correct_answer: entry.a,
          incorrect_answers: entry.i,
          category: entry.cat || 'General Knowledge',
          difficulty: entry.d || 'medium',
          type: entry.t || 'multiple',
          explanation: '',
        });
      }
    });

    if (!rawQuestions.length) return null;

    return {
      lang: parsed.l === 'en' ? 'en' : 'ar',
      challengerName: parsed.n || (parsed.l === 'en' ? 'Friend' : 'صديقك'),
      challengerPct: Number(parsed.p) || 0,
      challengerTime: Number(parsed.s) || 0,
      category: parsed.c || 'random',
      difficulty: parsed.d || 'random',
      rawQuestions,
    };
  } catch {
    return null;
  }
}
