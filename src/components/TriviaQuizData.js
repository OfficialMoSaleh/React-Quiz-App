import translations from '../i18n/translations';

const ALL_CATEGORY_IDS = [
  'random',
  '9',
  '18',
  '17',
  '19',
  '22',
  '23',
  '21',
  '25',
  '30',
  '27',
  '28',
  '20',
  '24',
  '26',
  '10',
  '11',
  '12',
  '14',
  '15',
  '16',
  '31',
  '32',
  '29',
  '13',
];

// Domains available in the curated Arabic trivia bank (172 questions)
const ARABIC_CATEGORY_IDS = [
  'random',
  '9',
  '18',
  '17',
  '19',
  '22',
  '23',
  '21',
  '25',
];

const quizData = {
  presets: [5, 10, 15, 20],
  difficulties: [
    { value: 'random', timer: 25 },
    { value: 'easy', timer: 30 },
    { value: 'medium', timer: 25 },
    { value: 'hard', timer: 20 },
  ],
  types: [{ value: 'random' }, { value: 'multiple' }, { value: 'boolean' }],
};

export function getCategoriesForLang(lang = 'ar') {
  const dict = translations[lang]?.categories || translations.en.categories;
  const ids = lang === 'ar' ? ARABIC_CATEGORY_IDS : ALL_CATEGORY_IDS;
  return ids.map((id) => ({
    value: id,
    label: dict[id] || id,
  }));
}

export function getCategoryLabel(value, lang = 'ar') {
  const dict = translations[lang]?.categories || translations.en.categories;
  const normalized = value === 'any' ? 'random' : String(value);
  return dict[normalized] || value || dict.random;
}

export default quizData;
