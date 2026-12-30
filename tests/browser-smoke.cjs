const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { mkdir } = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright");

const port = Number(process.env.QUIZ_TEST_PORT || 4183);
const url = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], { stdio: ["ignore", "inherit", "inherit"] });
const screenshotDir = process.env.QUIZ_SCREENSHOT_DIR;
const shot = async (page, name) => {
  if (!screenshotDir) return;
  await mkdir(screenshotDir, { recursive: true });
  await page.screenshot({ path: path.join(screenshotDir, name), fullPage: true });
};
const check = async () => {
  let browser;
  try {
    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) throw new Error("Preview server stopped");
      try {
        if ((await fetch(url)).ok) break;
      } catch { /* wait for startup */ }
      if (i === 59) throw new Error("Preview server unavailable");
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--no-sandbox"] });
    const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await desktop.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(url);
    await page.getByRole("heading", { name: /Bilgini ölç/ }).waitFor();
    await shot(page, "devquiz-desktop.png");
    await page.getByRole("radio", { name: /React/ }).check();
    await page.getByLabel("Zorluk seviyesi").selectOption("beginner");
    assert.equal(await page.getByLabel("Soru sayısı").inputValue(), "4");
    await page.getByRole("button", { name: /Quiz'i başlat/ }).click();
    await page.waitForURL("**/quiz");
    let originalQuestion = await page.locator(".question-title").innerText();
    await page.reload();
    await page.locator(".question-title").waitFor();
    assert.equal(await page.locator(".question-title").innerText(), originalQuestion);
    await page.locator(".option").first().click();
    await page.locator(".feedback").waitFor();
    assert.equal(await page.locator(".option:disabled").count(), 4);
    await shot(page, "devquiz-feedback.png");
    await page.getByRole("button", { name: /Sonraki soru/ }).click();
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: /Bu soruyu geç/ }).click();
      await page.getByRole("button", { name: i === 2 ? /Sonucu göster/ : /Sonraki soru/ }).click();
    }
    await page.waitForURL("**/result");
    await page.getByRole("heading", { name: "Konu bazında performans" }).waitFor();
    assert.equal(await page.locator(".review-item").count(), 4);
    await shot(page, "devquiz-result.png");
    await page.reload();
    await page.getByRole("heading", { name: "Konu bazında performans" }).waitFor();
    await page.getByRole("link", { name: "Tüm geçmiş →" }).click();
    await page.locator(".history-row").waitFor();
    assert.equal(await page.locator(".history-row").count(), 1);
    await page.locator(".history-row").click();
    await page.locator(".history-review .review-item").first().waitFor();
    await page.getByRole("combobox", { name: "Oturum modu" }).selectOption("timed");
    await page.getByText("Bu modda tamamlanan quiz yok").waitFor();
    await page.goto(url + "/result");
    await page.getByRole("button", { name: /Yanlışları ve boşları tekrar et/ }).click();
    await page.waitForURL("**/quiz");
    assert.ok(await page.locator(".quiz-progress").innerText().then((text) => /Soru 1[\s\S]*[34]/.test(text)));
    assert.deepEqual(errors, []);
    console.log("PASS desktop: filtering, resume/reload, answer feedback, skip, result, history/filter, targeted retry");
    await desktop.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1, hasTouch: true });
    const phone = await mobile.newPage();
    phone.on("pageerror", (error) => errors.push(error.message));
    await phone.goto(url + "/quiz");
    await phone.waitForURL(url + "/");
    await phone.getByRole("heading", { name: /Bilgini ölç/ }).waitFor();
    assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await shot(phone, "devquiz-mobile.png");
    await phone.clock.install({ time: new Date("2026-12-30T12:00:00Z") });
    await phone.getByRole("radio", { name: /Zamana karşı/ }).check();
    await phone.getByRole("button", { name: /Quiz'i başlat/ }).click();
    await phone.waitForURL("**/quiz");
    await phone.getByRole("timer").waitFor();
    await phone.clock.fastForward(31_000);
    await phone.getByText("Süre doldu", { exact: true }).waitFor();
    assert.equal(await phone.locator(".option:disabled").count(), 4);
    await phone.getByRole("button", { name: /Sonraki soru/ }).click();
    await phone.getByRole("timer").waitFor();
    assert.equal(await phone.locator(".option:enabled").count(), 4);
    assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await shot(phone, "devquiz-timed-mobile.png");
    assert.deepEqual(errors, []);
    console.log("PASS mobile: direct route fallback, responsive overflow, absolute timeout, next question, no JS errors");
    await mobile.close();
  } finally {
    if (browser) await browser.close();
    server.kill("SIGTERM");
  }
};
check().catch((error) => { console.error(error); process.exitCode = 1; });
