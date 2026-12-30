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
Node.js 20+ ve npm gerekir.
```bash
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview
```
Vite'in gösterdiği yerel adresi açın. SPA rotaları için dağıtımda index.html fallback yapılandırması gerekir.

## Mimari
- `src/data/QuizData.js`: kimlikleri kararlı, kategorili soru bankası.
- `src/lib/quizEngine.js`: saf quiz state geçişleri, süre kontrolleri, skor, doğrulama ve depolama.
- `src/components/`: quiz yapılandırması, soru, sonuç ve geçmiş ekranları.
- `tests/quizEngine.test.js`: Node test runner ile veri bütünlüğü, filtre, çift tıklama, timeout, skor ve storage regresyonları.

React 18 · React Router · Vite · Tailwind CSS + özel CSS · Node Test Runner.

## Tarayıcı regresyonu
`npm run build` sonrasında `npx playwright install chromium` ve `npm run test:browser` komutlarını çalıştırın. Mevcut Chromium için `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser` kullanılabilir. Test yalnızca yerel 127.0.0.1 önizleme sunucusunu açar; gerçek hesap veya dış servis kullanmaz.
