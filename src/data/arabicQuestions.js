import arabicBankA from './arabicBankA.js';
import arabicBankB from './arabicBankB.js';
import arabicExplanations from './arabicExplanations.js';

// 172 curated, verified, non-repeating Arabic trivia questions with educational explanations
const arabicQuestions = [...arabicBankA, ...arabicBankB].map((q, idx) => ({
  ...q,
  bankRef: `ar:${idx}`,
  explanation: arabicExplanations[idx] || '',
}));

export default arabicQuestions;
