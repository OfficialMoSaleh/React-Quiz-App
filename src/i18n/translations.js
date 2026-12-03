const translations = {
  en: {
    dir: 'ltr',
    pageTitle: 'Nibras — Interactive Quiz Platform',
    langToggleLabel: 'العربية',
    langToggleTitle: 'التبديل إلى اللغة العربية',
    lightModeLabel: 'Light',
    darkModeLabel: 'Dark',
    lightModeTitle: 'Switch to Light Mode',
    darkModeTitle: 'Switch to Dark Mode',
    optionLetters: ['A', 'B', 'C', 'D'],
    defaultPlayer: 'Player',

    // Navbar
    returnHomeTitle: 'Back to Home',
    leaderboard: 'Leaderboard',

    // Confirmation Modals
    modalExitTitle: 'Leave Current Quiz?',
    modalExitDesc:
      'If you leave now, your current progress in this quiz will not be saved.',
    modalExitStats: (answered, total, right) =>
      `Progress so far: ${answered} of ${total} answered • ${right} correct`,
    modalExitConfirm: 'Leave Quiz',
    modalStayCancel: 'Continue Playing',

    modalClearTitle: 'Clear Saved Scores?',
    modalClearDesc:
      'This will permanently delete all your past scores and history from this browser.',
    modalClearConfirm: 'Yes, Clear All',
    modalCancel: 'Cancel',

    // Home
    heroTitlePrefix: 'Test Your Knowledge & ',
    heroTitleHighlight: 'Challenge Yourself',
    heroSubtitle:
      'Pick your favorite topic, question count, and difficulty — or jump into a quick random quiz, review your answers, and share your score.',
    statCompleted: 'Quizzes Played',
    statBest: 'Best Score',
    statAccuracy: 'Average Score',
    loadingTitle: 'Preparing your questions...',
    loadingSubtitle: 'Selecting fresh questions and shuffling choices',
    playOfflineBtn: 'Start Random Quiz',

    // Setup Form & Validation
    setupCardTitle: 'Quiz Settings',
    setupCardBadge: 'All fields required *',
    quickPickDomainsTitle: 'Quick Topic Pick',
    quickPickDomainsHint: 'Click to select',
    liveHudTitle: 'Live Status',
    avgSpeedLabel: 'Avg Time / Question',
    accuracyBarLabel: 'Answers Breakdown',
    actionHubTitle: 'Options & Sharing',
    playerNameLabel: 'Your Name',
    playerNamePlaceholder: 'Enter your name (at least 2 letters)',
    numQuestionsLabel: 'Number of Questions',
    numInputPlaceholder: '1–50',
    randomCountPill: 'Random',
    selectDomainPlaceholder: '— Select a topic or Random —',
    selectDifficultyPlaceholder: '— Select difficulty or Random —',
    selectFormatPlaceholder: '— Select question type or Random —',
    categoryLabel: 'Topic',
    difficultyLabel: 'Difficulty & Timer',
    secPerQuestion: 's / question',
    questionTypeLabel: 'Question Type',
    instantFeedbackTitle: 'Show Answer Immediately',
    instantFeedbackOnDesc:
      'Tells you right away whether your selected choice is right or wrong.',
    instantFeedbackOffDesc:
      'Exam Mode — lets you change your answer freely until you click Next.',
    startQuizBtn: 'Start Quiz',
    quickMixBtn: 'Random Quiz',
    quickMixTitle: 'Automatically sets all choices to Random and starts right away',

    // Validation Messages
    valSummaryBanner:
      'Please fill in all highlighted fields before starting — or pick "Random".',
    valNameRequired: 'Please enter your name (at least 2 characters).',
    valNameTooLong: 'Name must be 26 characters or fewer.',
    valAmountRequired: 'Choose a number of questions (1–50) or pick "Random".',
    valAmountRange: 'Number of questions must be between 1 and 50.',
    valCategoryRequired: 'Please choose a topic or select "Random".',
    valDifficultyRequired: 'Please choose a difficulty level or select "Random".',
    valTypeRequired: 'Please choose a question type or select "Random".',

    // Difficulty & Types
    difficulties: {
      random: 'Random (All Levels)',
      any: 'Random (All Levels)',
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      mixed: 'Random Mix',
    },
    types: {
      random: 'Random (All Types)',
      any: 'Random (All Types)',
      multiple: 'Multiple Choice',
      boolean: 'True or False',
    },

    // Categories
    categories: {
      random: 'Random (All Topics)',
      any: 'Random (All Topics)',
      offline: 'Random Mix',
      '9': 'General Knowledge',
      '18': 'Computers & Programming',
      '17': 'Science & Nature',
      '19': 'Math & Logic',
      '30': 'Tech & Gadgets',
      '22': 'Geography & Capitals',
      '23': 'History',
      '21': 'Sports & Football',
      '27': 'Animals',
      '28': 'Vehicles',
      '25': 'Literature & Arts',
      '20': 'Mythology',
      '24': 'Politics',
      '26': 'Celebrities',
      '10': 'Books',
      '11': 'Movies',
      '12': 'Music',
      '14': 'Television',
      '15': 'Video Games',
      '16': 'Board Games',
      '31': 'Anime & Manga',
      '32': 'Cartoons',
      '29': 'Comics',
      '13': 'Theatre',
    },

    // Question Box & Lifelines
    questionCounter: (curr, total) => `Question ${curr} of ${total}`,
    remainingTime: 'Time Left',
    timerFrozenLabel: 'Freeze Time',
    pausedOriginalLabel: (sec) => `Main timer paused at ${sec}s`,
    lifelinesTitle: 'Helpers',
    lifeline5050: 'Remove 2 Choices (50/50)',
    lifeline5050Hint: 'Removes two wrong options',
    lifelineFreeze: 'Freeze Timer (15s)',
    lifelineFreezeHint: 'Counts -15s freeze time before resuming main timer',
    streakLabel: (n) => `${n} in a row`,
    bestStreakLabel: 'Best Streak',
    exitBtn: 'Leave',
    keyboardHintPrefix: 'Tip: Press',
    keyboardHintKeys: '1–4',
    keyboardHintMid: 'to choose,',
    keyboardHintEnter: 'Enter',
    keyboardHintSuffix: 'for next',
    nextBtn: 'Next',
    finishBtn: 'Finish Quiz',

    // Scoreboard
    tiers: {
      gold: { title: 'Outstanding Score! Well Done', badge: 'Gold Level' },
      silver: { title: 'Great Job! Very Strong Result', badge: 'Silver Level' },
      bronze: { title: 'Good Effort — Keep Going!', badge: 'Bronze Level' },
      challenger: { title: 'Nice Try — Review & Play Again!', badge: 'Try Again' },
    },
    completedIn: 'Finished in',
    finalScore: 'Final Score',
    totalQuestions: 'Questions',
    correct: 'Correct',
    wrong: 'Wrong',
    skipped: 'Timed Out',
    reviewAnswersBtn: 'Review Answers',
    playAgainBtn: 'Play Again (New Questions)',
    savePngBtn: 'Download Certificate',
    savingPngBtn: 'Preparing Image...',
    shareBtn: 'Share Image',
    challengeFriendBtn: 'Challenge a Friend (Same Quiz)',
    challengeCopiedBtn: 'Challenge Link Copied',
    challengeBannerBadge: 'Friend Challenge',
    challengeBannerTitle: (name, pct) =>
      `${name} challenged you to beat ${pct}% on the exact same quiz!`,
    challengeBannerMeta: (count, timeStr) =>
      `${count} questions • Opponent time: ${timeStr}`,
    acceptChallengeBtn: 'Accept Challenge',
    dismissChallengeBtn: 'Cancel',
    h2hWon: (name, oppPct) => `You beat ${name} (${oppPct}%) in this challenge!`,
    h2hTied: (name, oppPct) => `It's a tie with ${name} at ${oppPct}%!`,
    h2hLost: (name, oppPct) => `${name} is ahead with ${oppPct}% — try another round!`,
    explanationTitle: 'Did You Know?',
    explanationFallback: (ans, cat) =>
      `The correct answer in ${cat} is "${ans}".`,
    newQuizBtn: 'New Quiz',
    shareTitle: 'My Nibras Quiz Score',
    shareText: (pct, right, total, cat) =>
      `I scored ${pct}% (${right}/${total}) in ${cat} on Nibras!`,

    // Review Page
    noReviewTitle: 'No Quiz to Review Yet',
    noReviewDesc:
      'Finish a quiz first to check your answers and read the explanations.',
    startAQuizBtn: 'Start a Quiz',
    reviewTitle: 'Review Your Answers',
    reviewSubtitle: 'Check your choices, correct answers, and helpful notes',
    scoreboardBtn: 'Back to Score',
    filterAll: 'All',
    filterCorrect: 'Correct',
    filterWrong: 'Wrong',
    filterSkipped: 'Timed Out',
    noFilterMatch: 'No questions in this category.',
    statusCorrect: 'Correct',
    statusWrong: 'Wrong',
    statusSkipped: 'Timed Out',
    yourPickCorrect: 'Your Answer • Correct',
    correctAnswerTag: 'Correct Answer',
    yourPickWrong: 'Your Answer',

    // Leaderboard
    hallOfFame: 'Live Global Leaderboard',
    leaderboardTitle: 'Global Leaderboard',
    leaderboardSubtitle:
      'Real-time rankings of all players who completed quizzes on Nibras',
    globalBoardTab: 'Global Players',
    myDeviceTab: 'My Device',
    refreshBoardBtn: 'Refresh',
    loadingBoardMsg: 'Loading leaderboard scores...',
    boardErrorMsg: 'Could not load global scores right now.',
    youBadge: 'You',
    scoreSavedCloud: 'Saved to Global Leaderboard',
    scoreSavingCloud: 'Saving score to leaderboard...',
    clearHistoryBtn: 'Clear Local History',
    playQuizBtn: 'New Quiz',
    totalAttempts: 'Quizzes Played',
    highestScore: 'Best Score',
    averageScore: 'Average Score',
    correctAnswersCount: 'Total Correct',
    noScoresTitle: 'No Saved Scores Yet',
    noScoresDesc:
      'Complete your first quiz and your score will show up right here.',
    startFirstChallenge: 'Start First Quiz',
    topScoresTab: 'Top Scores',
    recentTab: 'Most Recent',
    showingAttempts: (n) => `Showing ${n} ${n === 1 ? 'quiz' : 'quizzes'}`,
    rightRatio: (c, t) => `${c}/${t} correct`,

    // Errors
    errNotEnough:
      'Not enough questions match all these filters together. Try fewer questions or pick "Random".',
    errRateLimit:
      'Server is busy for a few seconds. Wait a moment or start a Random Quiz.',
    errGeneric: 'Could not load questions with these settings. Please try again.',
    errNetwork:
      'Connection issue while loading questions. Try again or start a Random Quiz.',
  },

  ar: {
    dir: 'rtl',
    pageTitle: 'نِبراس | اختبر معلوماتك',
    langToggleLabel: 'English',
    langToggleTitle: 'Switch to English',
    lightModeLabel: 'نهاري',
    darkModeLabel: 'ليلي',
    lightModeTitle: 'التبديل إلى الوضع النهاري',
    darkModeTitle: 'التبديل إلى الوضع الليلي',
    optionLetters: ['أ', 'ب', 'ج', 'د'],
    defaultPlayer: 'لاعب',

    // Navbar
    returnHomeTitle: 'الرجوع للرئيسية',
    leaderboard: 'لوحة المتصدرين',

    // Confirmation Modals
    modalExitTitle: 'تأكيد الخروج من الاختبار',
    modalExitDesc:
      'لو خرجت دلوقتي مش هيتم حفظ إجاباتك ولا نتيجتك في الاختبار الحالي.',
    modalExitStats: (answered, total, right) =>
      `جاوبت على ${answered} من ${total} أسئلة • (${right} صح لحد دلوقتي)`,
    modalExitConfirm: 'خروج من الاختبار',
    modalStayCancel: 'كمل الاختبار',

    modalClearTitle: 'مسح سجل النتائج؟',
    modalClearDesc:
      'هيتم مسح كل نتائجك ومحاولاتك السابقة المحفوظة على المتصفح ده نهائياً.',
    modalClearConfirm: 'أيوه، امسح السجل',
    modalCancel: 'تراجع',

    // Home (Simple, general, friendly everyday Arabic)
    heroTitlePrefix: 'اختبر معلوماتك ',
    heroTitleHighlight: 'وتحدى نفسك كل يوم',
    heroSubtitle:
      'اختار القسم وعدد الأسئلة ومستوى الصعوبة اللي يناسبك، أو ابدأ اختبار عشوائي سريع، وشوف نتيجتك وتصحيح إجاباتك في الآخر.',
    statCompleted: 'اختبارات لعبتها',
    statBest: 'أعلى نتيجة',
    statAccuracy: 'متوسط نتائجك',
    loadingTitle: 'جاري تجهيز الأسئلة...',
    loadingSubtitle: 'بنجهزلك أسئلة جديدة غير مكررة',
    playOfflineBtn: 'ابدأ اختبار عشوائي',

    // Setup Form & Validation
    setupCardTitle: 'تجهيز الاختبار',
    setupCardBadge: 'كل الاختيارات مطلوبة *',
    quickPickDomainsTitle: 'اختيار سريع للقسم',
    quickPickDomainsHint: 'اضغط لتحديد القسم',
    liveHudTitle: 'متابعة الاختبار',
    avgSpeedLabel: 'متوسط وقت السؤال',
    accuracyBarLabel: 'ملخص الإجابات',
    actionHubTitle: 'النتيجة والمشاركة',
    playerNameLabel: 'اسمك',
    playerNamePlaceholder: 'اكتب اسمك هنا (حرفين على الأقل)',
    numQuestionsLabel: 'عدد الأسئلة',
    numInputPlaceholder: '1–50',
    randomCountPill: 'عشوائي',
    selectDomainPlaceholder: '— اختار القسم أو عشوائي —',
    selectDifficultyPlaceholder: '— اختار الصعوبة أو عشوائي —',
    selectFormatPlaceholder: '— اختار نوع الأسئلة أو عشوائي —',
    categoryLabel: 'القسم',
    difficultyLabel: 'مستوى الصعوبة والوقت',
    secPerQuestion: 'ثانية للسؤال',
    questionTypeLabel: 'نوع الأسئلة',
    instantFeedbackTitle: 'إظهار الصح والغلط فوراً',
    instantFeedbackOnDesc:
      'يعرفك إجابتك صح ولا غلط في نفس اللحظة أول ما تختارها.',
    instantFeedbackOffDesc:
      'وضع الامتحان — تقدر تغير إجابتك براحتك لحد ما تضغط التالي.',
    startQuizBtn: 'ابدأ الاختبار',
    quickMixBtn: 'اختبار عشوائي',
    quickMixTitle: 'يختار كل الإعدادات عشوائي ويبدأ على طول',

    // Validation Messages
    valSummaryBanner:
      'كمّل الاختيارات المطلوبة تحت الأول — مينفعش تسيب حاجة فاضية إلا لو اخترت "عشوائي".',
    valNameRequired: 'اكتب اسمك الأول (حرفين على الأقل).',
    valNameTooLong: 'الاسم مينفعش يزيد عن 26 حرف.',
    valAmountRequired: 'اختار عدد الأسئلة (من 1 لـ 50) أو اختار "عشوائي".',
    valAmountRange: 'عدد الأسئلة لازم يكون رقم صحيح بين 1 و 50.',
    valCategoryRequired: 'اختار القسم الأول أو حدد "عشوائي".',
    valDifficultyRequired: 'اختار مستوى الصعوبة أو حدد "عشوائي".',
    valTypeRequired: 'اختار نوع الأسئلة أو حدد "عشوائي".',

    // Difficulty & Types
    difficulties: {
      random: 'عشوائي (كل المستويات)',
      any: 'عشوائي (كل المستويات)',
      easy: 'سهل',
      medium: 'متوسط',
      hard: 'صعب',
      mixed: 'عشوائي',
    },
    types: {
      random: 'عشوائي (كل الأنواع)',
      any: 'عشوائي (كل الأنواع)',
      multiple: 'اختيار من متعدد',
      boolean: 'صح أو خطأ',
    },

    // Categories
    categories: {
      random: 'عشوائي (كل الأقسام)',
      any: 'عشوائي (كل الأقسام)',
      offline: 'اختبار عشوائي',
      '9': 'معلومات عامة',
      '18': 'كمبيوتر وبرمجة',
      '17': 'علوم وطبيعة وفضاء',
      '19': 'رياضيات وتفكير منطقي',
      '30': 'تكنولوجيا وأجهزة',
      '22': 'جغرافيا وعواصم',
      '23': 'تاريخ وحضارات',
      '21': 'رياضة وكرة قدم',
      '27': 'عالم الحيوان',
      '28': 'سيارات وطيران',
      '25': 'لغة عربية وأدب',
      '20': 'أساطير قديمة',
      '24': 'سياسة دولية',
      '26': 'مشاهير وشخصيات',
      '10': 'كتب وروايات',
      '11': 'سينما وأفلام',
      '12': 'موسيقى',
      '14': 'تلفزيون',
      '15': 'ألعاب فيديو',
      '16': 'ألعاب لوحية',
      '31': 'أنمي ومانجا',
      '32': 'رسوم متحركة',
      '29': 'قصص مصورة',
      '13': 'مسرح',
    },

    // Question Box & Lifelines
    questionCounter: (curr, total) => `السؤال ${curr} من ${total}`,
    remainingTime: 'الوقت المتبقي',
    timerFrozenLabel: 'عدّاد التجميد',
    pausedOriginalLabel: (sec) => `العداد الأصلي متوقف عند ${sec} ث`,
    lifelinesTitle: 'وسائل المساعدة',
    lifeline5050: 'حذف إجابتين (50/50)',
    lifeline5050Hint: 'بيحذف إجابتين غلط من الاختيارات',
    lifelineFreeze: 'تجميد الوقت (15 ث)',
    lifelineFreezeHint: 'يعد بالسالب 15 ثانية إضافية وبعدها يكمل العداد الأصلي',
    streakLabel: (n) => `${n} صح ورا بعض`,
    bestStreakLabel: 'أطول سلسلة صح',
    exitBtn: 'خروج',
    keyboardHintPrefix: 'اختصار: اضغط',
    keyboardHintKeys: '1–4',
    keyboardHintMid: 'للاختيار، و',
    keyboardHintEnter: 'Enter',
    keyboardHintSuffix: 'للتالي',
    nextBtn: 'التالي',
    finishBtn: 'إنهاء الاختبار',

    // Scoreboard
    tiers: {
      gold: { title: 'ممتاز جداً! نتيجة ولا أروع', badge: 'المستوى الذهبي' },
      silver: { title: 'شغل عالي! نتيجة مميزة جداً', badge: 'المستوى الفضي' },
      bronze: { title: 'مستوى كويس — كمل وهتجيب أعلى!', badge: 'المستوى البرونزي' },
      challenger: { title: 'محاولة كويسة — راجع الإجابات وجرب تاني!', badge: 'حاول تاني' },
    },
    completedIn: 'الوقت الكلي',
    finalScore: 'النتيجة النهائية',
    totalQuestions: 'كل الأسئلة',
    correct: 'صح',
    wrong: 'غلط',
    skipped: 'انتهى وقتها',
    reviewAnswersBtn: 'مراجعة الإجابات',
    playAgainBtn: 'العب تاني (أسئلة جديدة)',
    savePngBtn: 'تحميل الشهادة PNG',
    savingPngBtn: 'جاري تجهيز الشهادة...',
    shareBtn: 'مشاركة الشهادة',
    challengeFriendBtn: 'ابعت تحدي لصاحبك بنفس الأسئلة',
    challengeCopiedBtn: 'تم نسخ رابط التحدي',
    challengeBannerBadge: 'تحدي من صديق',
    challengeBannerTitle: (name, pct) =>
      `"${name}" بيتحداك تجيب أعلى من نتيجته (${pct}%) في نفس الأسئلة!`,
    challengeBannerMeta: (count, timeStr) =>
      `${count} أسئلة • خلصها في: ${timeStr}`,
    acceptChallengeBtn: 'اقبل التحدي وابدأ',
    dismissChallengeBtn: 'إلغاء',
    h2hWon: (name, oppPct) => `كسبت التحدي وتفوقت على ${name} (${oppPct}%)!`,
    h2hTied: (name, oppPct) => `اتعادلت مع ${name} بنفس النتيجة (${oppPct}%)!`,
    h2hLost: (name, oppPct) => `${name} متقدم عليك بنتيجة (${oppPct}%) — جرب تاني!`,
    explanationTitle: 'معلومة سريعة',
    explanationFallback: (ans, cat) =>
      `الإجابة الصحيحة في قسم "${cat}" هي: ${ans}.`,
    newQuizBtn: 'اختبار جديد',
    shareTitle: 'نتيجتي على نِبراس',
    shareText: (pct, right, total, cat) =>
      `جبت ${pct}% (${right} من ${total}) في قسم "${cat}" على نِبراس!`,

    // Review Page
    noReviewTitle: 'مفيش اختبار لمراجعته حالياً',
    noReviewDesc: 'خلص اختبار الأول عشان تقدر تراجع إجاباتك وتشوف التصحيح.',
    startAQuizBtn: 'ابدأ اختبار جديد',
    reviewTitle: 'مراجعة الإجابات',
    reviewSubtitle: 'شوف إجاباتك مقارنة بالإجابات الصحيحة مع معلومة توضيحية لكل سؤال',
    scoreboardBtn: 'الرجوع للنتيجة',
    filterAll: 'الكل',
    filterCorrect: 'الصح',
    filterWrong: 'الغلط',
    filterSkipped: 'انتهى وقتها',
    noFilterMatch: 'مفيش أسئلة في التصنيف ده.',
    statusCorrect: 'صح',
    statusWrong: 'غلط',
    statusSkipped: 'انتهى الوقت',
    yourPickCorrect: 'إجابتك • صح',
    correctAnswerTag: 'الإجابة الصحيحة',
    yourPickWrong: 'إجابتك',

    // Leaderboard
    hallOfFame: 'لوحة المتصدرين المباشرة',
    leaderboardTitle: 'لوحة المتصدرين العالمية',
    leaderboardSubtitle:
      'ترتيب حقيقي ومباشر لكل اللاعبين اللي أنهوا اختباراتهم على المنصة',
    globalBoardTab: 'كل اللاعبين',
    myDeviceTab: 'محاولاتي على جهازي',
    refreshBoardBtn: 'تحديث',
    loadingBoardMsg: 'جاري تحميل قائمة المتصدرين...',
    boardErrorMsg: 'تعذر تحميل المتصدرين حالياً، تأكد من الاتصال بالإنترنت.',
    youBadge: 'أنت',
    scoreSavedCloud: 'تم تسجيل نتيجتك في لوحة المتصدرين',
    scoreSavingCloud: 'جاري تسجيل نتيجتك في لوحة المتصدرين...',
    clearHistoryBtn: 'مسح سجل جهازي',
    playQuizBtn: 'اختبار جديد',
    totalAttempts: 'عدد المحاولات',
    highestScore: 'أعلى نتيجة',
    averageScore: 'متوسط النتائج',
    correctAnswersCount: 'مجموع الصح',
    noScoresTitle: 'مفيش نتائج محفوظة لسه',
    noScoresDesc: 'أول ما تخلص أول اختبار ليك هتلاقي نتيجتك محفوظة هنا.',
    startFirstChallenge: 'ابدأ أول اختبار',
    topScoresTab: 'الأعلى نتيجة',
    recentTab: 'الأحدث',
    showingAttempts: (n) => `إجمالي المحاولات: ${n}`,
    rightRatio: (c, t) => `${c} من ${t} صح`,

    // Errors
    errNotEnough:
      'عدد الأسئلة المتاحة للاختيارات دي أقل من المطلوب. قلل العدد أو اختار "عشوائي".',
    errRateLimit:
      'السيرفر مشغول لثواني بسيطة. استنى لحظة أو ابدأ اختبار عشوائي.',
    errGeneric: 'مقدرناش نحمل الأسئلة بالإعدادات دي، جرب مرة تانية.',
    errNetwork:
      'تأكد من اتصالك بالإنترنت أو ابدأ اختبار عشوائي فوراً.',
  },
};

export function formatDurationLocalized(totalSeconds, lang = 'ar') {
  const sec = Math.max(0, Math.round(totalSeconds || 0));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (lang === 'ar') {
    if (mins === 0) return `${rem} ث`;
    return `${mins} د ${rem} ث`;
  }
  if (mins === 0) return `${rem}s`;
  return `${mins}m ${rem.toString().padStart(2, '0')}s`;
}

export default translations;
