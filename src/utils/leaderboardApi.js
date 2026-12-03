import { supabase } from './supabaseClient.js';

function mapDbRowToRun(row) {
  return {
    id: row.id,
    playerName: row.player_name,
    categoryId: row.category_id,
    category: row.category_label,
    difficulty: row.difficulty,
    lang: row.lang,
    total: Number(row.total_questions),
    correct: Number(row.correct_answers),
    wrong: Number(row.wrong_answers),
    skipped: Number(row.skipped_answers || 0),
    bestStreak: Number(row.best_streak || 0),
    percentage: Number(row.percentage),
    timeTaken: Number(row.time_taken),
    createdAt: row.created_at,
  };
}

export async function insertGlobalScore(entry) {
  const payload = {
    player_name: String(entry.playerName || '').trim().slice(0, 26),
    category_id: String(entry.categoryId || 'random').slice(0, 24),
    category_label: String(entry.category || 'Random').slice(0, 80),
    difficulty: entry.difficulty || 'random',
    lang: entry.lang === 'en' ? 'en' : 'ar',
    total_questions: Number(entry.total) || 1,
    correct_answers: Number(entry.correct) || 0,
    wrong_answers: Number(entry.wrong) || 0,
    skipped_answers: Number(entry.skipped) || 0,
    best_streak: Number(entry.bestStreak) || 0,
    percentage: Number(entry.percentage) || 0,
    time_taken: Math.min(7200, Math.max(1, Math.round(entry.timeTaken || 1))),
  };

  const { data, error } = await supabase
    .from('quiz_scores')
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return mapDbRowToRun(data);
}

export async function fetchGlobalScores({ sortBy = 'top', limit = 50 } = {}) {
  let query = supabase
    .from('quiz_scores')
    .select('*')
    .neq('player_name', 'TestVerifier');

  if (sortBy === 'top') {
    query = query
      .order('percentage', { ascending: false })
      .order('correct_answers', { ascending: false })
      .order('time_taken', { ascending: true });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query.limit(limit);
  if (error) {
    throw error;
  }

  return (data || []).map(mapDbRowToRun);
}

export function subscribeGlobalScores(onInsert) {
  const channel = supabase
    .channel('public:quiz_scores_feed')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'quiz_scores' },
      (payload) => {
        if (payload?.new && onInsert) {
          onInsert(mapDbRowToRun(payload.new));
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
