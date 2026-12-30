import { useEffect, useReducer, useState } from "react";
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import Quiz from "./components/Quiz";
import Result from "./components/Result";
import History from "./components/History";
import { loadState, quizReducer, saveState } from "./lib/quizEngine";

const storage = () => {
  try { return window.localStorage; } catch { return null; }
};

function App() {
  const [state, dispatch] = useReducer(quizReducer, null, () => loadState(storage()));
  const [storageFailed, setStorageFailed] = useState(false);
  useEffect(() => {
    setStorageFailed(!saveState(storage(), state));
  }, [state]);
  const start = (config) => dispatch({ type: "START", config, id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`, now: Date.now() });
  return (
    <BrowserRouter>
      <header className="site-header">
        <div className="topbar">
          <Link to="/" className="brand" aria-label="DevQuiz ana sayfa"><span className="brand-mark">&lt;/&gt;</span> Dev<span>Quiz</span></Link>
          <nav aria-label="Ana menü">
            <NavLink to="/" end>Keşfet</NavLink>
            <NavLink to="/history">Geçmiş</NavLink>
          </nav>
          <span className="header-tag"><span className="status-dot" /> Öğrenme alanı</span>
        </div>
      </header>
      <main className="shell">
        {storageFailed && <p role="status" className="notice">Tarayıcı depolaması kullanılamıyor. Bu oturum çalışır, ancak yenileme sonrası ilerleme kaydedilmeyebilir.</p>}
        <Routes>
          <Route index element={<Home state={state} start={start} />} />
          <Route path="/quiz" element={state.session ? state.session.phase === "complete" ? <Navigate to="/result" replace /> : <Quiz key={state.session.id} session={state.session} dispatch={dispatch} /> : <Navigate to="/" replace />} />
          <Route path="/result" element={state.session?.phase === "complete" ? <Result session={state.session} start={start} /> : <Navigate to="/" replace />} />
          <Route path="/history" element={<History history={state.history} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>DevQuiz <span>·</span> Geliştirici bilgini her oturumda bir adım ilerlet.</footer>
    </BrowserRouter>
  );
}
export default App;
