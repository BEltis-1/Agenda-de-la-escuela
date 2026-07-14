import { useState, useEffect, useCallback } from "react";

// ── Color system ─────────────────────────────────────────────────────────────
const COLORS = {
  warm:   { bg: "#F1EFE8", text: "#444441", dot: "#888780", border: "#C8C6BC" },
  study:  { bg: "#E6F1FB", text: "#0C447C", dot: "#378ADD", border: "#85B7EB" },
  ex1:    { bg: "#EEEDFE", text: "#3C3489", dot: "#7F77DD", border: "#AFA9EC" },
  ex2:    { bg: "#FAEEDA", text: "#633806", dot: "#BA7517", border: "#EFC97A" },
  ex3:    { bg: "#FBEAF0", text: "#72243E", dot: "#D4537E", border: "#F0A8C0" },
  free:   { bg: "#E1F5EE", text: "#085041", dot: "#1D9E75", border: "#5DCAA5" },
  eval:   { bg: "#F3EFFE", text: "#4A2A7A", dot: "#9B6DD6", border: "#C4A4EE" },
  rest:   { bg: "#F7F6F2", text: "#888780", dot: "#C4C2BA", border: "#E0DED8" },
};

const TYPE_LABELS = {
  warm:  "Calentamiento",
  study: "Estudio técnico",
  ex1:   "Ejercicio 1",
  ex2:   "Ejercicio 2",
  ex3:   "Ejercicio 3",
  free:  "Dibujo libre",
  eval:  "Autoevaluación",
  rest:  "Descanso",
};

// ── M3 day data ───────────────────────────────────────────────────────────────
const M3_DAYS = [
  {
    date: "2026-07-11", label: "Sáb 11", focus: "Arranque — perspectiva básica", rest: false,
    blocks: [
      { type: "warm",  name: "Calentamiento",              time: "8:00",  duration: "50 min", note: "Líneas largas con todo el brazo + gesture cronometrado 30s-2min" },
      { type: "study", name: "Estudio técnico — perspectiva", time: "8:50", duration: "1h",    note: "Ver video del tutor · tomar apuntes · entender puntos de fuga" },
      { type: "ex1",   name: "Ej.1 — Encontrar perspectiva", time: "9:50", duration: "1h 20min", note: "Trazar líneas de fuga sobre imagen + añadir figuras geométricas respetando puntos de fuga" },
      { type: "ex2",   name: "Ej.2 — Copia asiento en perspectiva", time: "11:10", duration: "1h 20min", note: "Copiar asiento · luego cartoonizarlo respetando perspectiva" },
      { type: "free",  name: "Dibujo libre",               time: "12:30", duration: "30 min",  note: "Sin restricciones — descompresión" },
      { type: "eval",  name: "Autoevaluación del día",     time: "13:00", duration: "20 min",  note: "Anotar en bitácora: ¿qué entendí? ¿qué costó? ¿comparar con ayer?" },
    ],
  },
  {
    date: "2026-07-12", label: "Dom 12", focus: "Descanso", rest: true, blocks: [],
  },
  {
    date: "2026-07-13", label: "Lun 13", focus: "Profundizar perspectiva + rostro", rest: false,
    blocks: [
      { type: "warm",  name: "Calentamiento",              time: "8:00",  duration: "50 min", note: "Líneas + gesture · variar poses más complejas" },
      { type: "study", name: "Estudio técnico — método Hampton", time: "8:50", duration: "1h", note: "Ver video del tutor · método de rostro simplificado de Michael Hampton" },
      { type: "ex1",   name: "Ej.1 — Perspectiva con objetos", time: "9:50", duration: "1h 20min", note: "Nueva imagen · identificar puntos de fuga + añadir objetos 3D simples" },
      { type: "ex2",   name: "Ej.2 — Asiento cartoon iteración 2", time: "11:10", duration: "1h",    note: "Aplicar correcciones del día anterior · más limpieza de líneas" },
      { type: "ex3",   name: "Ej.3 — Rostro Hampton · frontal",  time: "12:10", duration: "1h",    note: "Primer intento del rostro simplificado · sin detalles · solo forma" },
      { type: "free",  name: "Dibujo libre",               time: "13:10", duration: "20 min", note: "Exploración libre" },
      { type: "eval",  name: "Autoevaluación del día",     time: "13:30", duration: "20 min", note: "Bitácora: comparar rostro de hoy con el primer intento" },
    ],
  },
  {
    date: "2026-07-14", label: "Mar 14", focus: "Descanso", rest: true, blocks: [],
  },
  {
    date: "2026-07-15", label: "Mié 15", focus: "Rotación en perspectiva", rest: false,
    blocks: [
      { type: "warm",  name: "Calentamiento",              time: "8:00",  duration: "50 min", note: "Líneas + gesture · enfocarse en formas del rostro" },
      { type: "study", name: "Estudio técnico — deformación por perspectiva", time: "8:50", duration: "1h", note: "Ver video · cómo las proporciones se deforman según rotación y perspectiva" },
      { type: "ex1",   name: "Ej.1 — Perspectiva escena compleja", time: "9:50", duration: "1h 20min", note: "Imagen con más elementos · identificar jerarquía de planos" },
      { type: "ex2",   name: "Ej.2 — Asiento · vista 3/4", time: "11:10", duration: "1h",    note: "Cambiar el ángulo del asiento · aplicar perspectiva diferente" },
      { type: "ex3",   name: "Ej.3 — Rostro Hampton · 3/4",       time: "12:10", duration: "1h",    note: "Rotar el rostro en 3/4 · deformar proporciones según perspectiva" },
      { type: "free",  name: "Dibujo libre",               time: "13:10", duration: "20 min", note: "Exploración" },
      { type: "eval",  name: "Autoevaluación del día",     time: "13:30", duration: "20 min", note: "Bitácora: ¿mejoró la rotación respecto al lunes?" },
    ],
  },
  {
    date: "2026-07-16", label: "Jue 16", focus: "Descanso", rest: true, blocks: [],
  },
  {
    date: "2026-07-17", label: "Vie 17", focus: "Integración — todo junto", rest: false,
    blocks: [
      { type: "warm",  name: "Calentamiento",              time: "8:00",  duration: "50 min", note: "Líneas + gesture · preparar la sesión más completa" },
      { type: "study", name: "Repaso técnico libre",       time: "8:50",  duration: "30 min", note: "Repasar apuntes de los 3 días anteriores · identificar el punto débil" },
      { type: "ex1",   name: "Ej.1 — Perspectiva · versión fuerte", time: "9:20", duration: "1h 20min", note: "Elegir la imagen que más cuesta · trabajarla con calma" },
      { type: "ex2",   name: "Ej.2 — Asiento + cartoon · versión final", time: "10:40", duration: "1h 20min", note: "Mejor versión del asiento · pulir líneas" },
      { type: "ex3",   name: "Ej.3 — Rostro Hampton · perfil o vista libre", time: "12:00", duration: "1h",    note: "Nueva rotación · deformar proporciones conscientemente" },
      { type: "free",  name: "Dibujo libre",               time: "13:00", duration: "30 min", note: "Combinar perspectiva + rostro libremente" },
      { type: "eval",  name: "Autoevaluación semanal",     time: "13:30", duration: "20 min", note: "Comparar día 1 vs hoy · anotar qué cambió · qué llevar a la entrega" },
    ],
  },
  {
    date: "2026-07-18", label: "Sáb 18", focus: "Descanso pre-entrega", rest: true, blocks: [],
  },
  {
    date: "2026-07-19", label: "Dom 19", focus: "Entrega M3 🎯", rest: false,
    blocks: [
      { type: "eval",  name: "Seleccionar trabajos para entrega", time: "9:00",  duration: "30 min", note: "Escoger el mejor de cada ejercicio" },
      { type: "eval",  name: "Preparar archivo digital",          time: "9:30",  duration: "30 min", note: "JPEG · resolución correcta · nombre del archivo según formato del tutor" },
      { type: "free",  name: "Entrega 🎯",                        time: "10:00", duration: "",        note: "Enviar antes del cierre del módulo" },
    ],
  },
];

const DEFAULT_DATA = {
  activeModule: "M3",
  modules: {
    M3: {
      name: "Módulo 3",
      description: "Perspectiva, copia con perspectiva y rostro Hampton",
      startDate: "2026-07-11",
      endDate:   "2026-07-19",
      deliveryDate: "2026-07-19",
      pattern: "2-1-2-1 (2 práctica · 1 descanso)",
      exercises: [
        { id: "ex1", name: "Ej.1 — Perspectiva en imagen", type: "ex1",
          desc: "Identificar puntos de fuga en imagen + añadir figuras geométricas u objetos respetando los ejes de perspectiva" },
        { id: "ex2", name: "Ej.2 — Copia asiento en perspectiva", type: "ex2",
          desc: "Copiar un asiento con perspectiva correcta · luego cartoonizarlo conservando la perspectiva" },
        { id: "ex3", name: "Ej.3 — Rostro Hampton rotado", type: "ex3",
          desc: "Copia de rostro simplificado método Michael Hampton · rotarlo deformando proporciones según perspectiva" },
      ],
      days: M3_DAYS,
    },
  },
  blockChecks: {},
};

const STORAGE_KEY = "agenda_arte_v2";

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function saveData(d) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {}
}

// ── Tiny components ───────────────────────────────────────────────────────────
function Tag({ type, children }) {
  const c = COLORS[type] || COLORS.rest;
  return (
    <span style={{ background: c.bg, color: c.text, border: `0.5px solid ${c.border}`, fontSize: 10, padding: "2px 8px", borderRadius: 20, fontWeight: 600, display: "inline-block", whiteSpace: "nowrap" }}>
      {children || TYPE_LABELS[type]}
    </span>
  );
}

function Btn({ onClick, children, variant = "ghost", style = {} }) {
  const base = { fontSize: 12, padding: "5px 11px", borderRadius: 7, cursor: "pointer", border: "0.5px solid", transition: "opacity .15s", ...style };
  const variants = {
    ghost:   { background: "transparent", borderColor: "var(--color-border-secondary)", color: "var(--color-text-secondary)" },
    primary: { background: "#E1F5EE", borderColor: "#5DCAA5", color: "#085041", fontWeight: 500 },
    danger:  { background: "transparent", borderColor: "#F09595", color: "#A32D2D" },
  };
  return <button onClick={onClick} style={{ ...base, ...variants[variant] }}>{children}</button>;
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <label style={{ fontSize: 11, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  );
}
const INP = { width: "100%", fontSize: 13, padding: "7px 10px", borderRadius: 7, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", boxSizing: "border-box" };

function Modal({ title, onClose, children }) {
  return (
    <div onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "var(--color-background-primary)", borderRadius: 14, border: "0.5px solid var(--color-border-secondary)", padding: "1.25rem", width: "min(480px, 94vw)", maxHeight: "88vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)" }}>{title}</span>
          <button onClick={onClose} style={{ fontSize: 20, border: "none", background: "none", cursor: "pointer", color: "var(--color-text-secondary)", lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Block row inside a day ────────────────────────────────────────────────────
function BlockRow({ block, done, onToggle, onEdit, onDelete }) {
  const c = COLORS[block.type] || COLORS.rest;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", opacity: done ? .5 : 1 }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: done ? "#1D9E75" : c.dot, flexShrink: 0, marginTop: 6 }} />
      <div style={{ minWidth: 40, fontSize: 11, color: "var(--color-text-secondary)", paddingTop: 2, flexShrink: 0 }}>{block.time}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-primary)", textDecoration: done ? "line-through" : "none", marginBottom: 1 }}>{block.name}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {block.duration && <span style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{block.duration}</span>}
          {block.note && <span style={{ fontSize: 11, color: "var(--color-text-secondary)", opacity: .8 }}>· {block.note}</span>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
        <button onClick={onToggle} title={done ? "Desmarcar" : "Marcar como hecho"}
          style={{ width: 24, height: 24, borderRadius: 6, border: `0.5px solid ${done ? "#5DCAA5" : "var(--color-border-secondary)"}`, background: done ? "#E1F5EE" : "transparent", cursor: "pointer", fontSize: 13, color: done ? "#085041" : "var(--color-text-secondary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {done ? "✓" : "○"}
        </button>
        <button onClick={onEdit} title="Editar"
          style={{ width: 24, height: 24, borderRadius: 6, border: "0.5px solid var(--color-border-secondary)", background: "transparent", cursor: "pointer", fontSize: 12, color: "var(--color-text-secondary)" }}>✎</button>
        <button onClick={onDelete} title="Eliminar"
          style={{ width: 24, height: 24, borderRadius: 6, border: "0.5px solid #F09595", background: "transparent", cursor: "pointer", fontSize: 13, color: "#A32D2D" }}>×</button>
      </div>
    </div>
  );
}

// ── Main app ──────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(() => loadData() || DEFAULT_DATA);
  const [tab, setTab] = useState("agenda");
  const [selectedDay, setSelectedDay] = useState(0);
  const [modal, setModal] = useState(null); // null | "editBlock" | "addBlock" | "editDay" | "addDay" | "editModule" | "addModule" | "editExercise" | "addExercise"
  const [form, setForm] = useState({});

  useEffect(() => { saveData(data); }, [data]);

  const mod = data.modules[data.activeModule];
  const moduleKeys = Object.keys(data.modules);

  const upd = useCallback(fn => setData(prev => fn(JSON.parse(JSON.stringify(prev)))), []);

  const bKey = (date, i) => `${data.activeModule}__${date}__${i}`;

  function toggleBlock(date, i) {
    upd(d => { d.blockChecks[bKey(date, i)] = !d.blockChecks[bKey(date, i)]; return d; });
  }
  function toggleAllDay(date, blocks) {
    const allDone = blocks.every((_, i) => data.blockChecks[bKey(date, i)]);
    upd(d => { blocks.forEach((_, i) => { d.blockChecks[bKey(date, i)] = !allDone; }); return d; });
  }

  function openEditBlock(di, bi) {
    setForm({ _di: di, _bi: bi, ...mod.days[di].blocks[bi] });
    setModal("editBlock");
  }
  function saveEditBlock() {
    upd(d => { const { _di, _bi, ...b } = form; d.modules[d.activeModule].days[_di].blocks[_bi] = b; return d; });
    setModal(null);
  }
  function deleteBlock(di, bi) {
    upd(d => { d.modules[d.activeModule].days[di].blocks.splice(bi, 1); return d; });
  }
  function openAddBlock(di) {
    setForm({ _di: di, type: "ex1", name: "", time: "", duration: "", note: "" });
    setModal("addBlock");
  }
  function saveAddBlock() {
    upd(d => { const { _di, ...b } = form; d.modules[d.activeModule].days[_di].blocks.push(b); return d; });
    setModal(null);
  }

  function openEditDay(di) {
    const day = mod.days[di];
    setForm({ _di: di, date: day.date, label: day.label, focus: day.focus, rest: !!day.rest });
    setModal("editDay");
  }
  function saveEditDay() {
    upd(d => { const { _di, ...rest } = form; Object.assign(d.modules[d.activeModule].days[_di], rest); return d; });
    setModal(null);
  }
  function openAddDay() {
    setForm({ date: "", label: "", focus: "", rest: false });
    setModal("addDay");
  }
  function saveAddDay() {
    upd(d => { d.modules[d.activeModule].days.push({ ...form, blocks: [] }); return d; });
    setModal(null);
  }
  function deleteDay(di) {
    if (!window.confirm("¿Eliminar este día?")) return;
    upd(d => { d.modules[d.activeModule].days.splice(di, 1); return d; });
    setSelectedDay(Math.max(0, selectedDay - 1));
  }

  function openEditModule() {
    setForm({ name: mod.name, description: mod.description, startDate: mod.startDate, endDate: mod.endDate, deliveryDate: mod.deliveryDate, pattern: mod.pattern || "" });
    setModal("editModule");
  }
  function saveEditModule() {
    upd(d => { Object.assign(d.modules[d.activeModule], form); return d; });
    setModal(null);
  }
  function openAddModule() {
    setForm({ _id: "", name: "", description: "", startDate: "", endDate: "", deliveryDate: "", pattern: "" });
    setModal("addModule");
  }
  function saveAddModule() {
    const id = form._id || `M_${Date.now()}`;
    upd(d => {
      d.modules[id] = { name: form.name, description: form.description, startDate: form.startDate, endDate: form.endDate, deliveryDate: form.deliveryDate, pattern: form.pattern, exercises: [], days: [] };
      d.activeModule = id;
      return d;
    });
    setSelectedDay(0);
    setModal(null);
  }

  function openAddExercise() {
    setForm({ name: "", desc: "", type: "ex1" });
    setModal("addExercise");
  }
  function saveAddExercise() {
    upd(d => { d.modules[d.activeModule].exercises.push({ id: `ex_${Date.now()}`, ...form }); return d; });
    setModal(null);
  }
  function deleteExercise(id) {
    upd(d => { d.modules[d.activeModule].exercises = d.modules[d.activeModule].exercises.filter(e => e.id !== id); return d; });
  }

  // progress
  const progress = mod.days.map(day => {
    const t = day.blocks.length;
    const done = day.blocks.filter((_, i) => data.blockChecks[bKey(day.date, i)]).length;
    return { t, done };
  });
  const totalT = progress.reduce((a, p) => a + p.t, 0);
  const totalD = progress.reduce((a, p) => a + p.done, 0);
  const pct = totalT > 0 ? Math.round((totalD / totalT) * 100) : 0;

  const today = new Date().toISOString().slice(0, 10);
  const todayIdx = mod.days.findIndex(d => d.date === today);
  const displayIdx = Math.min(selectedDay, mod.days.length - 1);
  const displayDay = mod.days[displayIdx];

  const daysLeft = mod.deliveryDate
    ? Math.ceil((new Date(mod.deliveryDate) - new Date(today)) / 86400000)
    : null;

  const activeDays = mod.days.filter(d => !d.rest).length;

  const TABS = [["agenda", "Agenda"], ["semana", "Semana"], ["ejercicios", "Ejercicios"], ["modulo", "Módulo"]];

  return (
    <div style={{ fontFamily: "var(--font-sans)", padding: "1rem 0", maxWidth: 720 }}>

      {/* ── Header ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem", gap: 10, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 600, color: "var(--color-text-primary)", marginBottom: 2 }}>
            Agenda de arte
          </div>
          <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>
            {mod.name} · {mod.description}
          </div>
          {mod.pattern && <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 2 }}>Patrón: {mod.pattern}</div>}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <select value={data.activeModule}
            onChange={e => { upd(d => { d.activeModule = e.target.value; return d; }); setSelectedDay(0); }}
            style={{ ...INP, width: "auto", padding: "5px 10px", fontSize: 12 }}>
            {moduleKeys.map(k => <option key={k} value={k}>{data.modules[k].name}</option>)}
          </select>
          <Btn onClick={openAddModule} variant="primary">+ Módulo</Btn>
        </div>
      </div>

      {/* ── Metrics ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: 8, marginBottom: 10 }}>
        {[
          { l: "Progreso M3",      v: `${pct}%`,                           s: `${totalD}/${totalT} bloques` },
          { l: "Entrega en",       v: daysLeft != null ? (daysLeft > 0 ? `${daysLeft}d` : daysLeft === 0 ? "hoy" : "pasado") : "—", s: mod.deliveryDate },
          { l: "Días de práctica", v: activeDays,                          s: "en este módulo" },
          { l: "Ejercicios",       v: mod.exercises.length,                s: "definidos" },
        ].map((m, i) => (
          <div key={i} style={{ background: "var(--color-background-secondary)", borderRadius: 9, padding: ".7rem 1rem" }}>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 2 }}>{m.l}</div>
            <div style={{ fontSize: 19, fontWeight: 600, color: "var(--color-text-primary)", lineHeight: 1.2 }}>{m.v}</div>
            <div style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{m.s}</div>
          </div>
        ))}
      </div>

      {/* progress bar */}
      <div style={{ height: 4, background: "var(--color-border-tertiary)", borderRadius: 2, overflow: "hidden", marginBottom: "1.25rem" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: "#1D9E75", borderRadius: 2, transition: "width .4s" }} />
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 5, marginBottom: "1.25rem", flexWrap: "wrap" }}>
        {TABS.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            style={{ padding: "6px 14px", fontSize: 13, borderRadius: 8, border: `${tab === id ? "1.5px" : "0.5px"} solid ${tab === id ? "var(--color-border-primary)" : "var(--color-border-secondary)"}`, background: tab === id ? "var(--color-background-secondary)" : "transparent", color: tab === id ? "var(--color-text-primary)" : "var(--color-text-secondary)", cursor: "pointer", fontWeight: tab === id ? 600 : 400 }}>
            {label}
          </button>
        ))}
      </div>

      {/* ══════════════ TAB: AGENDA ══════════════ */}
      {tab === "agenda" && (
        <div>
          {/* day selector strip */}
          <div style={{ display: "flex", gap: 5, overflowX: "auto", paddingBottom: 8, marginBottom: "1rem" }}>
            {mod.days.map((day, di) => {
              const p = progress[di];
              const isToday = day.date === today;
              const isDone  = p.t > 0 && p.done === p.t;
              const isSel   = displayIdx === di;
              const dotBg   = day.rest ? "#C4C2BA" : isDone ? "#1D9E75" : isToday ? "#378ADD" : "var(--color-border-secondary)";
              return (
                <button key={di} onClick={() => setSelectedDay(di)}
                  style={{ flexShrink: 0, padding: "6px 10px", borderRadius: 9, border: `${isSel ? "1.5px" : "0.5px"} solid ${isToday ? "#1D9E75" : isSel ? "var(--color-border-primary)" : "var(--color-border-tertiary)"}`, background: isDone ? "#E1F5EE" : isSel ? "var(--color-background-secondary)" : "transparent", cursor: "pointer", textAlign: "center", minWidth: 54 }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: isToday ? "#085041" : "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: ".03em" }}>
                    {day.label.split(" ")[0]}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" }}>
                    {day.label.split(" ")[1] || ""}
                  </div>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: dotBg, margin: "3px auto 0" }} />
                </button>
              );
            })}
          </div>

          {/* selected day */}
          {displayDay && (
            <div style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, background: "var(--color-background-primary)", overflow: "hidden" }}>
              {/* day header */}
              <div style={{ padding: "10px 14px", background: displayDay.rest ? "#F7F6F2" : "var(--color-background-secondary)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {!displayDay.rest && (
                    <input type="checkbox"
                      checked={displayDay.blocks.length > 0 && displayDay.blocks.every((_, i) => data.blockChecks[bKey(displayDay.date, i)])}
                      onChange={() => toggleAllDay(displayDay.date, displayDay.blocks)}
                      style={{ width: 16, height: 16, accentColor: "#1D9E75", cursor: "pointer" }} />
                  )}
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text-primary)" }}>{displayDay.label}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{displayDay.focus}</div>
                  </div>
                  {displayDay.date === today && <Tag type="free">hoy</Tag>}
                </div>
                <div style={{ display: "flex", gap: 5 }}>
                  {!displayDay.rest && <span style={{ fontSize: 11, color: "var(--color-text-secondary)", alignSelf: "center" }}>{progress[displayIdx].done}/{progress[displayIdx].t}</span>}
                  <Btn onClick={() => openEditDay(displayIdx)}>editar día</Btn>
                  <Btn onClick={() => deleteDay(displayIdx)} variant="danger">eliminar</Btn>
                </div>
              </div>

              {/* blocks */}
              {!displayDay.rest ? (
                <div style={{ padding: "4px 14px 10px" }}>
                  {displayDay.blocks.map((b, bi) => (
                    <BlockRow key={bi} block={b}
                      done={!!data.blockChecks[bKey(displayDay.date, bi)]}
                      onToggle={() => toggleBlock(displayDay.date, bi)}
                      onEdit={() => openEditBlock(displayIdx, bi)}
                      onDelete={() => deleteBlock(displayIdx, bi)} />
                  ))}
                  <button onClick={() => openAddBlock(displayIdx)}
                    style={{ marginTop: 8, width: "100%", fontSize: 12, padding: "6px", borderRadius: 7, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", color: "var(--color-text-secondary)", cursor: "pointer" }}>
                    + añadir bloque
                  </button>

                  {/* bitácora reminder */}
                  {displayDay.blocks.some(b => b.type === "eval") && (
                    <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 8, background: "#F3EFFE", border: "0.5px solid #C4A4EE", fontSize: 11, color: "#4A2A7A" }}>
                      📓 <strong>Bitácora física:</strong> al terminar la autoevaluación, anotar en el cuaderno — ¿qué entendí? ¿qué costó? ¿cómo comparar con el día anterior?
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ padding: "1rem 14px", fontSize: 12, color: "var(--color-text-secondary)" }}>
                  Día de descanso completo. Sin cuota, sin módulos.
                </div>
              )}
            </div>
          )}

          <button onClick={openAddDay}
            style={{ marginTop: 10, width: "100%", fontSize: 12, padding: "8px", borderRadius: 8, border: "0.5px dashed var(--color-border-secondary)", background: "transparent", color: "var(--color-text-secondary)", cursor: "pointer" }}>
            + añadir día al módulo
          </button>
        </div>
      )}

      {/* ══════════════ TAB: SEMANA ══════════════ */}
      {tab === "semana" && (
        <div>
          <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 10 }}>
            Patrón: <strong>{mod.pattern || "—"}</strong> · Toca un día para ir a la agenda.
          </div>

          {/* time block legend */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 12 }}>
            {Object.entries(TYPE_LABELS).map(([k, v]) => (
              <Tag key={k} type={k}>{v}</Tag>
            ))}
          </div>

          {mod.days.map((day, di) => {
            const p = progress[di];
            const isToday = day.date === today;
            const isDone  = p.t > 0 && p.done === p.t;
            return (
              <div key={di} onClick={() => { setSelectedDay(di); setTab("agenda"); }}
                style={{ border: `0.5px solid ${isToday ? "#5DCAA5" : "var(--color-border-tertiary)"}`, borderRadius: 10, marginBottom: 5, overflow: "hidden", background: isDone ? "#F0FAF6" : day.rest ? "#F7F6F2" : "var(--color-background-primary)", cursor: "pointer" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px" }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text-primary)" }}>{day.label}</span>
                    <span style={{ fontSize: 11, color: "var(--color-text-secondary)", marginLeft: 8 }}>{day.focus}</span>
                    {isToday && <span style={{ marginLeft: 8 }}><Tag type="free">hoy</Tag></span>}
                  </div>
                  <div style={{ fontSize: 11, color: isDone ? "#085041" : "var(--color-text-secondary)", fontWeight: isDone ? 600 : 400 }}>
                    {day.rest ? "descanso" : isDone ? "✓ completo" : `${p.done}/${p.t}`}
                  </div>
                </div>
                {!day.rest && day.blocks.length > 0 && (
                  <div style={{ padding: "0 12px 8px", display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {day.blocks.map((b, bi) => {
                      const done = !!data.blockChecks[bKey(day.date, bi)];
                      return (
                        <span key={bi} style={{ ...{}, opacity: done ? .45 : 1, textDecoration: done ? "line-through" : "none" }}>
                          <Tag type={b.type}>{b.name.length > 28 ? b.name.slice(0, 28) + "…" : b.name}</Tag>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ══════════════ TAB: EJERCICIOS ══════════════ */}
      {tab === "ejercicios" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" }}>Ejercicios — {mod.name}</div>
            <Btn onClick={openAddExercise} variant="primary">+ añadir</Btn>
          </div>

          {/* time allocation guide */}
          <div style={{ background: "#F3EFFE", border: "0.5px solid #C4A4EE", borderRadius: 9, padding: "10px 14px", marginBottom: 12, fontSize: 12, color: "#3C3489", lineHeight: 1.6 }}>
            <strong>Distribución de tiempo recomendada por día</strong> (5–6h totales)<br />
            <span style={{ color: "#4A2A7A" }}>
              Calentamiento 50min · Estudio técnico 1h · Ej.1 ~1h20 · Ej.2 ~1h20 · Ej.3 ~1h · Libre 20–30min · Autoevaluación 20min
            </span><br />
            <span style={{ fontSize: 11, opacity: .8 }}>Los tiempos son orientativos — ajusta según tu velocidad. Lo importante es no saltarte ningún bloque.</span>
          </div>

          {mod.exercises.map(ex => {
            const c = COLORS[ex.type] || COLORS.ex1;
            return (
              <div key={ex.id} style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, marginBottom: 7, padding: "10px 14px", background: "var(--color-background-primary)", display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.dot, flexShrink: 0, marginTop: 5 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: 3 }}>{ex.name}</div>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)", lineHeight: 1.5 }}>{ex.desc}</div>
                  <div style={{ marginTop: 5 }}><Tag type={ex.type} /></div>
                </div>
                <Btn onClick={() => deleteExercise(ex.id)} variant="danger">×</Btn>
              </div>
            );
          })}
          {mod.exercises.length === 0 && (
            <div style={{ fontSize: 12, color: "var(--color-text-secondary)", padding: "1rem 0" }}>
              No hay ejercicios aún. Añade uno para empezar.
            </div>
          )}
        </div>
      )}

      {/* ══════════════ TAB: MÓDULO ══════════════ */}
      {tab === "modulo" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-primary)" }}>Datos del módulo activo</div>
            <Btn onClick={openEditModule}>editar</Btn>
          </div>

          {[
            ["Nombre", mod.name],
            ["Descripción", mod.description],
            ["Fecha de inicio", mod.startDate],
            ["Fecha de fin", mod.endDate],
            ["Fecha de entrega", mod.deliveryDate],
            ["Patrón de días", mod.pattern],
          ].map(([l, v]) => (
            <div key={l} style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <div style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 130 }}>{l}</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-primary)" }}>{v || "—"}</div>
            </div>
          ))}

          <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 9, background: "#FAEEDA", border: "0.5px solid #EFC97A", fontSize: 12, color: "#633806", lineHeight: 1.6 }}>
            <strong>Bitácora física</strong> — Al terminar cada día de práctica, anotar en el cuaderno:<br />
            · ¿Qué entendí bien hoy? · ¿Qué fue lo más difícil? · ¿Comparado con el día anterior, qué cambió?<br />
            · Una página por día es suficiente. La consistencia vale más que la extensión.
          </div>

          <div style={{ marginTop: 10, padding: "10px 14px", borderRadius: 9, background: "#E6F1FB", border: "0.5px solid #85B7EB", fontSize: 12, color: "#0C447C", lineHeight: 1.6 }}>
            <strong>Cuando llegue M4</strong> — Usar el botón "+ Módulo" del encabezado para crear el nuevo módulo, cargar sus días y ejercicios, y cambiar el activo desde el selector. Los datos del M3 quedan guardados.
          </div>
        </div>
      )}

      {/* ══════════════ MODALS ══════════════ */}

      {modal === "editBlock" && (
        <Modal title="Editar bloque" onClose={() => setModal(null)}>
          <Field label="Nombre"><input style={INP} value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
          <Field label="Hora (ej. 9:00)"><input style={INP} value={form.time || ""} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} /></Field>
          <Field label="Duración (ej. 1h 20min)"><input style={INP} value={form.duration || ""} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} /></Field>
          <Field label="Nota"><input style={INP} value={form.note || ""} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} /></Field>
          <Field label="Tipo">
            <select style={INP} value={form.type || "ex1"} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <Btn onClick={() => setModal(null)}>cancelar</Btn>
            <Btn onClick={saveEditBlock} variant="primary">guardar</Btn>
          </div>
        </Modal>
      )}

      {modal === "addBlock" && (
        <Modal title="Añadir bloque" onClose={() => setModal(null)}>
          <Field label="Nombre"><input style={INP} value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
          <Field label="Hora"><input style={INP} value={form.time || ""} placeholder="8:00" onChange={e => setForm(f => ({ ...f, time: e.target.value }))} /></Field>
          <Field label="Duración"><input style={INP} value={form.duration || ""} placeholder="1h" onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} /></Field>
          <Field label="Nota"><input style={INP} value={form.note || ""} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} /></Field>
          <Field label="Tipo">
            <select style={INP} value={form.type || "ex1"} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <Btn onClick={() => setModal(null)}>cancelar</Btn>
            <Btn onClick={saveAddBlock} variant="primary">añadir</Btn>
          </div>
        </Modal>
      )}

      {modal === "editDay" && (
        <Modal title="Editar día" onClose={() => setModal(null)}>
          <Field label="Etiqueta (ej. Lun 13)"><input style={INP} value={form.label || ""} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} /></Field>
          <Field label="Fecha (YYYY-MM-DD)"><input style={INP} value={form.date || ""} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></Field>
          <Field label="Enfoque del día"><input style={INP} value={form.focus || ""} onChange={e => setForm(f => ({ ...f, focus: e.target.value }))} /></Field>
          <Field label="¿Día de descanso?">
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--color-text-primary)", cursor: "pointer" }}>
              <input type="checkbox" checked={!!form.rest} onChange={e => setForm(f => ({ ...f, rest: e.target.checked }))} style={{ accentColor: "#1D9E75" }} />
              Sí, marcar como descanso
            </label>
          </Field>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <Btn onClick={() => setModal(null)}>cancelar</Btn>
            <Btn onClick={saveEditDay} variant="primary">guardar</Btn>
          </div>
        </Modal>
      )}

      {modal === "addDay" && (
        <Modal title="Añadir día" onClose={() => setModal(null)}>
          <Field label="Etiqueta (ej. Sáb 20)"><input style={INP} value={form.label || ""} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} /></Field>
          <Field label="Fecha (YYYY-MM-DD)"><input style={INP} value={form.date || ""} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></Field>
          <Field label="Enfoque del día"><input style={INP} value={form.focus || ""} onChange={e => setForm(f => ({ ...f, focus: e.target.value }))} /></Field>
          <Field label="¿Día de descanso?">
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--color-text-primary)", cursor: "pointer" }}>
              <input type="checkbox" checked={!!form.rest} onChange={e => setForm(f => ({ ...f, rest: e.target.checked }))} style={{ accentColor: "#1D9E75" }} />
              Sí, marcar como descanso
            </label>
          </Field>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <Btn onClick={() => setModal(null)}>cancelar</Btn>
            <Btn onClick={saveAddDay} variant="primary">añadir</Btn>
          </div>
        </Modal>
      )}

      {modal === "editModule" && (
        <Modal title="Editar módulo" onClose={() => setModal(null)}>
          <Field label="Nombre"><input style={INP} value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
          <Field label="Descripción"><input style={INP} value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></Field>
          <Field label="Inicio (YYYY-MM-DD)"><input style={INP} value={form.startDate || ""} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} /></Field>
          <Field label="Fin (YYYY-MM-DD)"><input style={INP} value={form.endDate || ""} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} /></Field>
          <Field label="Entrega (YYYY-MM-DD)"><input style={INP} value={form.deliveryDate || ""} onChange={e => setForm(f => ({ ...f, deliveryDate: e.target.value }))} /></Field>
          <Field label="Patrón de días (texto libre)"><input style={INP} value={form.pattern || ""} placeholder="ej. 2-1-2-1" onChange={e => setForm(f => ({ ...f, pattern: e.target.value }))} /></Field>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <Btn onClick={() => setModal(null)}>cancelar</Btn>
            <Btn onClick={saveEditModule} variant="primary">guardar</Btn>
          </div>
        </Modal>
      )}

      {modal === "addModule" && (
        <Modal title="Nuevo módulo" onClose={() => setModal(null)}>
          <Field label="ID (ej. M4)"><input style={INP} value={form._id || ""} placeholder="M4" onChange={e => setForm(f => ({ ...f, _id: e.target.value }))} /></Field>
          <Field label="Nombre"><input style={INP} value={form.name || ""} placeholder="Módulo 4" onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
          <Field label="Descripción"><input style={INP} value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></Field>
          <Field label="Inicio (YYYY-MM-DD)"><input style={INP} value={form.startDate || ""} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} /></Field>
          <Field label="Fin (YYYY-MM-DD)"><input style={INP} value={form.endDate || ""} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} /></Field>
          <Field label="Entrega (YYYY-MM-DD)"><input style={INP} value={form.deliveryDate || ""} onChange={e => setForm(f => ({ ...f, deliveryDate: e.target.value }))} /></Field>
          <Field label="Patrón de días"><input style={INP} value={form.pattern || ""} placeholder="ej. 2-1-2-1" onChange={e => setForm(f => ({ ...f, pattern: e.target.value }))} /></Field>
          <div style={{ fontSize: 11, color: "var(--color-text-secondary)", background: "var(--color-background-secondary)", borderRadius: 7, padding: "8px 10px", marginBottom: 8 }}>
            Después de crear el módulo, añade los días desde la pestaña Agenda y los ejercicios desde Ejercicios.
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn onClick={() => setModal(null)}>cancelar</Btn>
            <Btn onClick={saveAddModule} variant="primary">crear módulo</Btn>
          </div>
        </Modal>
      )}

      {modal === "addExercise" && (
        <Modal title="Añadir ejercicio" onClose={() => setModal(null)}>
          <Field label="Nombre"><input style={INP} value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
          <Field label="Descripción"><input style={INP} value={form.desc || ""} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} /></Field>
          <Field label="Tipo">
            <select style={INP} value={form.type || "ex1"} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
            <Btn onClick={() => setModal(null)}>cancelar</Btn>
            <Btn onClick={saveAddExercise} variant="primary">añadir</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
