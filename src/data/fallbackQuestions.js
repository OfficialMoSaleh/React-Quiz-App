import englishBankA from './englishBankA.js';
import englishBankB from './englishBankB.js';
import englishExplanations from './englishExplanations.js';

// 160 curated, verified, non-repeating English trivia questions with educational explanations
const fallbackQuestions = [...englishBankA, ...englishBankB].map((q, idx) => ({
  ...q,
  bankRef: `en:${idx}`,
  explanation: englishExplanations[idx] || '',
}));

export default fallbackQuestions;
