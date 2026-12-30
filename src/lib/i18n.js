export const LANGUAGE_KEY = "devquiz:language";
export const LANGUAGE_OPTIONS = ["tr", "en"];
export const localeFor = (lang) => lang === "en" ? "en-US" : "tr-TR";

export function loadLanguage(storage) {
  try {
    const language = storage?.getItem(LANGUAGE_KEY);
    return LANGUAGE_OPTIONS.includes(language) ? language : "tr";
  } catch {
    return "tr";
  }
}
export function saveLanguage(storage, lang) {
  try {
    if (!storage || !LANGUAGE_OPTIONS.includes(lang)) return false;
    storage.setItem(LANGUAGE_KEY, lang);
    return true;
  } catch {
    return false;
  }
}
const copy = {
  tr: {
    title: "DevQuiz — Geliştirici Bilgi Testi",
    description: "DevQuiz ile HTML, CSS, JavaScript, React ve backend bilgini ölç. Açıklamalı sorular ve yerel öğrenme geçmişi.",
    homeAria: "DevQuiz ana sayfa", menu: "Ana menü", discover: "Keşfet", history: "Geçmiş",
    language: "Dil / Language", storageError: "Tarayıcı depolaması kullanılamıyor. Bu oturum çalışır, ancak yenileme sonrası ilerleme veya dil tercihi kaydedilmeyebilir.",
    footer: "Geliştirici bilgini her oturumda bir adım ilerlet.",
    heroBadge: "ETKİLEŞİMLİ GELİŞTİRİCİ TESTİ", heroLine1: "Bilgini ölç.", heroLine2: "Seviyeni yükselt.",
    heroIntro: "Web geliştirmeden backend'e, teknik sorularla pratik yap. Cevapları öğren, gelişimini takip et.",
    codeDay: "her gün", codeComment: "// küçük adımlar, gerçek beceriler.", codeSuccess: "✓ yeni seviye açıldı",
    bank: "Soru bankası", topicCount: "{count} farklı konu", sessions: "Tamamlanan oturum", localHistory: "Bu tarayıcıdaki geçmiş",
    accuracy: "Genel başarı", accuracyDetail: "{correct} doğru / {total} soru", firstQuiz: "İlk quiz'ini tamamla",
    resumeTitle: "Devam eden quiz'in var", resumeText: "{done}/{total} soru tamamlandı. İlerlemen bu tarayıcıda saklanır.", resume: "Kaldığın yerden devam et",
    topicSelection: "01 / KONU SEÇİMİ", chooseTopic: "Neleri öğrenmek istersin?", available: "{count} uygun soru",
    catAll: "Karışık", catAllDesc: "Tüm konulardan rastgele pratik", catWeb: "HTML & CSS", catWebDesc: "Semantik, erişilebilirlik ve responsive tasarım",
    catJs: "JavaScript", catJsDesc: "Dil temelleri, asenkron akış ve veri işleme", catReact: "React", catReactDesc: "Bileşenler, state ve performans",
    catBackend: "API & Backend", catBackendDesc: "HTTP, güvenlik ve veri modelleme",
    difficulty: "Zorluk seviyesi", allLevels: "Tüm seviyeler", beginner: "Başlangıç", intermediate: "Orta",
    quantity: "Soru sayısı", questionCount: "{count} soru", mode: "Çalışma modu", practice: "Pratik", practiceMode: "Pratik modu",
    practiceDesc: "Süre sınırı yok. Kendi hızında ilerle.", timed: "Zamana karşı", timedDesc: "Her soru için 30 saniye.",
    overwrite: "Yeni quiz başlatmak devam eden oturumun yerini alır.", startHint: "Her sorudan sonra doğru cevabı ve açıklamasını gör.",
    start: "Quiz'i başlat", newStart: "Yeni quiz başlat",
    learningBadge: "02 / ÖĞRENME HARİTASI", learningTitle: "Konu konu gelişimini izle",
    learningHint: "En son tamamlanan 50 oturum, her sorunun son sonucuna göre değerlendirilir. Tekrarlar aynı soruyu birden fazla saymaz.",
    seen: "{seen}/{total} soru görüldü", lastCorrect: "{correct} soru son denemede doğru", noTopicData: "Henüz pratik yapılmadı",
    coverage: "{topic} konu kapsamı", progressLabel: "{topic} son doğru cevap oranı",
    focusTitle: "Sıradaki pratik", focusBody: "Bu konuda henüz görmediğin veya son denemede doğru cevaplamadığın {count} soru var.",
    focusStart: "{topic} çalış", focusCompleted: "Tüm soruları son denemende doğru cevapladın. Bilgini yeni oturumlarla taze tut.", focusActive: "Önce mevcut quiz'ini tamamla.",
    back: "Keşfet'e dön", question: "Soru {number}", completed: "{count} tamamlandı", quizProgress: "Quiz ilerlemesi", remainingSeconds: "Kalan saniye", seconds: "sn",
    correctTag: "Doğru", yourChoice: "Seçimin", timeout: "Süre doldu", skipped: "Soru geçildi", correctFeedback: "Doğru cevap!", wrongFeedback: "Bu sefer olmadı",
    correctAnswer: "Doğru cevap:", skip: "Bu soruyu geç", feedbackHint: "Cevabını seçince açıklama gösterilir.", finalQuestion: "Son soru tamamlandı", ready: "Hazır olduğunda devam et", showResult: "Sonucu göster", next: "Sonraki soru",
    resultBadge: "OTURUM TAMAMLANDI", great: "Harika ilerleme!", good: "İyi bir başlangıç!", keepPracticing: "Pratik yapmaya devam!",
    resultIntro: "Güçlü olduğun konuları ve tekrar edebileceğin soruları aşağıda incele.",
    score: "Başarı", correct: "Doğru", incorrect: "Yanlış", unanswered: "Cevapsız", perTopic: "Konu bazında performans",
    review: "Cevap inceleme", allHistory: "Tüm geçmiş", yourAnswer: "Senin cevabın:", noAnswer: "Cevaplanmadı",
    reviewAll: "Tüm cevaplar", reviewMissed: "Yanlış ve boşlar", noMissed: "Bu oturumda yanlış veya boş soru yok.",
    newQuiz: "Yeni quiz", retry: "Yanlışları ve boşları tekrar et ({count})",
    historyBadge: "ÖĞRENME TAKİBİ", historyTitle: "Quiz geçmişin", historyIntro: "Son 50 tamamlanan oturum bu tarayıcıda saklanır. Sonuçlarını tekrar inceleyebilirsin.",
    historySessions: "Oturumlar", sessionMode: "Oturum modu", modeLabel: "Mod", topicLabel: "Konu", sessionTopic: "Oturum konusu", all: "Tümü",
    noHistoryMatch: "Bu filtrelere uyan tamamlanmış quiz yok", noHistory: "Henüz tamamlanan quiz yok",
    historyEmpty: "Bilgini test etmek için bir oturum başlat.", clearFilters: "Filtreleri temizle", rightOf: "{correct}/{total} doğru", sessionAnswers: "Oturum cevapları",
  },
  en: {
    title: "DevQuiz — Developer Knowledge Test",
    description: "Test your HTML, CSS, JavaScript, React and backend knowledge with explained answers and local learning history.",
    homeAria: "DevQuiz home", menu: "Main navigation", discover: "Discover", history: "History",
    language: "Dil / Language", storageError: "Browser storage is unavailable. You can still use this session, but your progress or language preference may not survive a reload.",
    footer: "Build your developer knowledge one session at a time.",
    heroBadge: "INTERACTIVE DEVELOPER QUIZ", heroLine1: "Test your knowledge.", heroLine2: "Level up your skills.",
    heroIntro: "Practise technical questions from web development to backend. Learn from each answer and track your progress.",
    codeDay: "every day", codeComment: "// small steps. real skills.", codeSuccess: "✓ next level unlocked",
    bank: "Question bank", topicCount: "{count} different topics", sessions: "Completed sessions", localHistory: "History on this browser",
    accuracy: "Overall accuracy", accuracyDetail: "{correct} correct / {total} questions", firstQuiz: "Complete your first quiz",
    resumeTitle: "You have an active quiz", resumeText: "{done}/{total} questions completed. Your progress is saved in this browser.", resume: "Resume where you left off",
    topicSelection: "01 / PICK A TOPIC", chooseTopic: "What would you like to learn?", available: "{count} matching questions",
    catAll: "Mixed", catAllDesc: "Random practice across all topics", catWeb: "HTML & CSS", catWebDesc: "Semantics, accessibility and responsive design",
    catJs: "JavaScript", catJsDesc: "Language fundamentals, async flow and data handling", catReact: "React", catReactDesc: "Components, state and performance",
    catBackend: "API & Backend", catBackendDesc: "HTTP, security and data modelling",
    difficulty: "Difficulty", allLevels: "All levels", beginner: "Beginner", intermediate: "Intermediate",
    quantity: "Question count", questionCount: "{count} questions", mode: "Study mode", practice: "Practice", practiceMode: "Practice mode",
    practiceDesc: "No time limit. Learn at your own pace.", timed: "Against the clock", timedDesc: "30 seconds for each question.",
    overwrite: "Starting a new quiz replaces your active session.", startHint: "See the correct answer and explanation after every question.",
    start: "Start quiz", newStart: "Start a new quiz",
    learningBadge: "02 / LEARNING MAP", learningTitle: "Track your progress by topic",
    learningHint: "Based on the latest result for each question in your last 50 completed sessions. Repeated questions are not counted more than once.",
    seen: "{seen}/{total} questions seen", lastCorrect: "{correct} correct on last attempt", noTopicData: "Not practised yet",
    coverage: "{topic} topic coverage", progressLabel: "{topic} last-answer accuracy",
    focusTitle: "Next practice", focusBody: "{count} questions in this topic are unseen or were not correct on your last attempt.",
    focusStart: "Practise {topic}", focusCompleted: "You answered every question correctly on your last attempt. Keep your knowledge fresh with more practice.", focusActive: "Finish your active quiz first.",
    back: "Back to Discover", question: "Question {number}", completed: "{count} completed", quizProgress: "Quiz progress", remainingSeconds: "Seconds remaining", seconds: "sec",
    correctTag: "Correct", yourChoice: "Your choice", timeout: "Time is up", skipped: "Question skipped", correctFeedback: "Correct answer!", wrongFeedback: "Not quite this time",
    correctAnswer: "Correct answer:", skip: "Skip this question", feedbackHint: "An explanation appears after you choose an answer.", finalQuestion: "Last question completed", ready: "Continue when you are ready", showResult: "See results", next: "Next question",
    resultBadge: "SESSION COMPLETE", great: "Great progress!", good: "A good start!", keepPracticing: "Keep practising!",
    resultIntro: "Explore your strongest topics and the questions worth revisiting below.",
    score: "Accuracy", correct: "Correct", incorrect: "Incorrect", unanswered: "Skipped", perTopic: "Performance by topic",
    review: "Review answers", allHistory: "All history", yourAnswer: "Your answer:", noAnswer: "Not answered",
    reviewAll: "All answers", reviewMissed: "Missed answers", noMissed: "No incorrect or unanswered questions in this session.",
    newQuiz: "New quiz", retry: "Retry missed questions ({count})",
    historyBadge: "LEARNING HISTORY", historyTitle: "Your quiz history", historyIntro: "Your last 50 completed sessions are saved in this browser. Revisit your results anytime.",
    historySessions: "Sessions", sessionMode: "Session mode", modeLabel: "Mode", topicLabel: "Topic", sessionTopic: "Session topic", all: "All",
    noHistoryMatch: "No completed quiz matches these filters", noHistory: "No completed quizzes yet",
    historyEmpty: "Start a session to test your knowledge.", clearFilters: "Clear filters", rightOf: "{correct}/{total} correct", sessionAnswers: "Session answers",
  },
};

export function t(language, key, values = {}) {
  const template = (copy[language] ?? copy.tr)[key];
  if (template === undefined) throw new Error(`Unknown translation key: ${key}`);
  return template.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}
const categoryKeys = { all: "catAll", web: "catWeb", javascript: "catJs", react: "catReact", backend: "catBackend" };
const difficultyKeys = { all: "allLevels", beginner: "beginner", intermediate: "intermediate" };
export const categoryLabel = (lang, id) => t(lang, categoryKeys[id] ?? "catAll");
export const categoryDescription = (lang, id) => t(lang, `${categoryKeys[id] ?? "catAll"}Desc`);
export const difficultyLabel = (lang, id) => t(lang, difficultyKeys[id] ?? "allLevels");
export const modeLabel = (lang, mode) => t(lang, mode === "timed" ? "timed" : "practice");
export const percentLabel = (lang, percent) => new Intl.NumberFormat(localeFor(lang), { style: "percent", maximumFractionDigits: 0 }).format(percent / 100);
export const translationKeys = Object.freeze({ tr: Object.keys(copy.tr), en: Object.keys(copy.en) });
