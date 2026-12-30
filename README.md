# DevQuiz — Geliştirici Bilgi Testi

Eski üç soruluk React quiz uygulamasının geliştirilmiş sürümü. HTML/CSS, JavaScript, React ve API/backend alanlarında açıklamalı teknik sorularla çalışmaya odaklanır.

## Özellikler
- 32 özgün soru, dört konu ve iki zorluk seviyesi.
- Konu/seviye/soru sayısı seçimi, rastgele soru ve seçenek sırası.
- Zamansız pratik veya her soru için 30 saniyelik mod.
- Her yanıtta doğru cevap ve açıklama; yanlış/boş soruları yeniden çözme.
- Konu bazlı sonuç özeti, toplam başarı ve son 50 oturumun incelemesi.
- Tarayıcıda kalıcı oturum ve geçmiş. Arka plan/yenileme durumunda gerçek süreye göre çalışan zamanlayıcı.
- Duyarlı arayüz, klavye ile kullanılabilen form/cevap kontrolleri, azaltılmış hareket tercihi.

Kullanıcı hesabı, sunucu veya dış API yoktur. İlerleme yalnızca aynı tarayıcının localStorage alanında saklanır; cihazlar arasında senkronize olmaz ve kullanıcı tarafından değiştirilebilir. Bu nedenle resmi sınav veya güvenli değerlendirme sistemi değildir.

## Yerelde çalıştırma
Node.js 24.x ve npm gerekir.
```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview
```
Vite'in gösterdiği yerel adresi açın. Vercel dağıtımında `vercel.json`, /quiz, /result ve /history rotalarını index.html dosyasına yönlendirir; diğer statik dağıtımlarda SPA fallback yapılandırması gerekir.

## Mimari
- `src/data/QuizData.js`: kimlikleri kararlı, kategorili soru bankası.
- `src/lib/quizEngine.js`: saf quiz state geçişleri, süre kontrolleri, skor, doğrulama ve depolama.
- `src/components/`: quiz yapılandırması, soru, sonuç ve geçmiş ekranları.
- `tests/quizEngine.test.js`: Node test runner ile veri bütünlüğü, filtre, çift tıklama, timeout, skor ve storage regresyonları.

React 18 · React Router · Vite · Tailwind CSS + özel CSS · Node Test Runner.

## Tarayıcı regresyonu
`npm run build` sonrasında `npx playwright install chromium` ve `npm run test:browser` komutlarını çalıştırın. Mevcut Chromium için `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser` kullanılabilir. Test yalnızca yerel 127.0.0.1 önizleme sunucusunu açar; gerçek hesap veya dış servis kullanmaz.

## Dil desteği ve öğrenme haritası / Localization & learning map

TR / EN dil seçici, arayüzü ve 32 sorunun metnini, seçeneklerini ve açıklamalarını birlikte değiştirir. Türkçe varsayılandır. Dil tercihi quiz oturumundan ayrı saklanır; değişiklik süreyi, puanı, soru ve cevap kimliklerini veya geçmişi sıfırlamaz. Öğrenme haritası her sorunun son tamamlanan denemesini dikkate alır; tekrarlar kapsamı yapay olarak yükseltmez. Görülmemiş veya yanlış/boş cevaplanmış sorular için konu önerisi sunar.

The TR/EN switch localizes every question, option, explanation and interface label. Turkish is the default. Language preference is stored independently from quiz progress; switching languages preserves answers, randomized order, score, deadlines and history. The learning map derives coverage from unique questions and their latest outcomes across retained completed sessions. History supports mode and topic filters; review supports all answers or just missed questions. All state remains browser-local.
