import { useEffect, useReducer, useState } from "react";
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import Quiz from "./components/Quiz";
import Result from "./components/Result";
import History from "./components/History";
import { loadState, quizReducer, saveState } from "./lib/quizEngine";
import { loadLanguage, saveLanguage, t } from "./lib/i18n";

const storage = () => {
  try { return window.localStorage; } catch { return null; }
};

function App() {
  const [state, dispatch] = useReducer(quizReducer, null, () => loadState(storage()));
  const [lang, setLang] = useState(() => loadLanguage(storage()));
  const [sessionStorageFailed, setSessionStorageFailed] = useState(false);
  const [languageStorageFailed, setLanguageStorageFailed] = useState(false);
  useEffect(() => {
    setSessionStorageFailed(!saveState(storage(), state));
  }, [state]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t(lang, "title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t(lang, "description"));
    setLanguageStorageFailed(!saveLanguage(storage(), lang));
  }, [lang]);
  const start = (config) => dispatch({ type: "START", config, id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`, now: Date.now() });
  return (
    <BrowserRouter>
      <header className="site-header">
        <div className="topbar">
          <Link to="/" className="brand" aria-label={t(lang, "homeAria")}><span className="brand-mark">&lt;/&gt;</span> Dev<span>Quiz</span></Link>
          <nav aria-label={t(lang, "menu")}>
            <NavLink to="/" end>{t(lang, "discover")}</NavLink>
            <NavLink to="/history">{t(lang, "history")}</NavLink>
          </nav>
          <div role="group" aria-label={t(lang, "language")} className="language-switch">
            <button type="button" lang="tr" aria-label="Türkçe" aria-pressed={lang === "tr"} onClick={() => setLang("tr")}>TR</button>
            <span aria-hidden="true">/</span>
            <button type="button" lang="en" aria-label="English" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
          </div>
        </div>
      </header>
      <main className="shell">
        {(sessionStorageFailed || languageStorageFailed) && <p role="status" className="notice">{t(lang, "storageError")}</p>}
        <Routes>
          <Route index element={<Home state={state} start={start} lang={lang} />} />
          <Route path="/quiz" element={state.session ? state.session.phase === "complete" ? <Navigate to="/result" replace /> : <Quiz key={state.session.id} session={state.session} dispatch={dispatch} lang={lang} /> : <Navigate to="/" replace />} />
          <Route path="/result" element={state.session?.phase === "complete" ? <Result session={state.session} start={start} lang={lang} /> : <Navigate to="/" replace />} />
          <Route path="/history" element={<History history={state.history} lang={lang} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>DevQuiz <span>·</span> {t(lang, "footer")}</footer>
    </BrowserRouter>
  );
}
export default App;
