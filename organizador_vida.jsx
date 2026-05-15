
import { useState, useEffect } from "react";

const AREAS = [
  { id: "salud", label: "Salud", emoji: "🏃", color: "#4ade80" },
  { id: "trabajo", label: "Trabajo", emoji: "💼", color: "#60a5fa" },
  { id: "finanzas", label: "Finanzas", emoji: "💰", color: "#facc15" },
  { id: "relaciones", label: "Relaciones", emoji: "❤️", color: "#f87171" },
  { id: "ocio", label: "Ocio", emoji: "🎯", color: "#c084fc" },
  { id: "personal", label: "Personal", emoji: "🌱", color: "#fb923c" },
];

const PRIORITIES = ["Alta", "Media", "Baja"];

const defaultState = {
  tasks: [],
  habits: [],
  goals: [],
  notes: "",
  energy: 3,
};

function useLocalState() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem("vida_organizer");
      return saved ? JSON.parse(saved) : defaultState;
    } catch {
      return defaultState;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("vida_organizer", JSON.stringify(state));
    } catch {}
  }, [state]);

  return [state, setState];
}

export default function VidaOrganizer() {
  const [state, setState] = useLocalState();
  const [activeTab, setActiveTab] = useState("hoy");
  const [newTask, setNewTask] = useState({ text: "", area: "personal", priority: "Media" });
  const [newHabit, setNewHabit] = useState({ text: "", area: "salud" });
  const [newGoal, setNewGoal] = useState({ text: "", area: "personal", deadline: "" });
  const [filter, setFilter] = useState("todas");

  const today = new Date().toISOString().split("T")[0];

  // Tasks
  const addTask = () => {
    if (!newTask.text.trim()) return;
    setState(s => ({
      ...s,
      tasks: [...s.tasks, { id: Date.now(), ...newTask, done: false, date: today }],
    }));
    setNewTask({ text: "", area: "personal", priority: "Media" });
  };

  const toggleTask = (id) => {
    setState(s => ({
      ...s,
      tasks: s.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t),
    }));
  };

  const deleteTask = (id) => {
    setState(s => ({ ...s, tasks: s.tasks.filter(t => t.id !== id) }));
  };

  // Habits
  const addHabit = () => {
    if (!newHabit.text.trim()) return;
    setState(s => ({
      ...s,
      habits: [...s.habits, { id: Date.now(), ...newHabit, streak: 0, completedDates: [] }],
    }));
    setNewHabit({ text: "", area: "salud" });
  };

  const toggleHabit = (id) => {
    setState(s => ({
      ...s,
      habits: s.habits.map(h => {
        if (h.id !== id) return h;
        const alreadyDone = h.completedDates.includes(today);
        return {
          ...h,
          completedDates: alreadyDone
            ? h.completedDates.filter(d => d !== today)
            : [...h.completedDates, today],
          streak: alreadyDone ? Math.max(0, h.streak - 1) : h.streak + 1,
        };
      }),
    }));
  };

  const deleteHabit = (id) => {
    setState(s => ({ ...s, habits: s.habits.filter(h => h.id !== id) }));
  };

  // Goals
  const addGoal = () => {
    if (!newGoal.text.trim()) return;
    setState(s => ({
      ...s,
      goals: [...s.goals, { id: Date.now(), ...newGoal, progress: 0, done: false }],
    }));
    setNewGoal({ text: "", area: "personal", deadline: "" });
  };

  const updateGoalProgress = (id, val) => {
    setState(s => ({
      ...s,
      goals: s.goals.map(g => g.id === id ? { ...g, progress: Number(val), done: Number(val) === 100 } : g),
    }));
  };

  const deleteGoal = (id) => {
    setState(s => ({ ...s, goals: s.goals.filter(g => g.id !== id) }));
  };

  const getArea = (id) => AREAS.find(a => a.id === id) || AREAS[5];

  const todayTasks = state.tasks.filter(t => t.date === today);
  const doneTodayCount = todayTasks.filter(t => t.done).length;

  const filteredTasks = filter === "todas"
    ? state.tasks
    : state.tasks.filter(t => t.area === filter);

  const tabs = [
    { id: "hoy", label: "Hoy", emoji: "☀️" },
    { id: "tareas", label: "Tareas", emoji: "✅" },
    { id: "habitos", label: "Hábitos", emoji: "🔄" },
    { id: "metas", label: "Metas", emoji: "🎯" },
    { id: "notas", label: "Notas", emoji: "📝" },
  ];

  const energyLabels = ["", "Agotado", "Cansado", "Normal", "Bien", "Excelente"];
  const energyColors = ["", "#ef4444", "#f97316", "#facc15", "#4ade80", "#22c55e"];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
      color: "#e2e8f0",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: "0",
    }}>
      {/* Header */}
      <div style={{
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        padding: "20px 24px 0",
      }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, background: "linear-gradient(135deg, #818cf8, #c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                🌟 Organizador de Vida
              </h1>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "#94a3b8" }}>
                {new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>Energía de hoy</div>
              <div style={{ display: "flex", gap: 4 }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} onClick={() => setState(s => ({ ...s, energy: n }))}
                    style={{
                      width: 24, height: 24, borderRadius: "50%", border: "none", cursor: "pointer",
                      background: n <= state.energy ? energyColors[state.energy] : "rgba(255,255,255,0.1)",
                      transition: "all 0.2s",
                    }} />
                ))}
              </div>
              <div style={{ fontSize: 11, color: energyColors[state.energy], marginTop: 3 }}>
                {energyLabels[state.energy]}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 2 }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                style={{
                  padding: "10px 16px", border: "none", cursor: "pointer", borderRadius: "8px 8px 0 0",
                  background: activeTab === t.id ? "rgba(129,140,248,0.2)" : "transparent",
                  color: activeTab === t.id ? "#818cf8" : "#64748b",
                  borderBottom: activeTab === t.id ? "2px solid #818cf8" : "2px solid transparent",
                  fontWeight: activeTab === t.id ? 600 : 400, fontSize: 14, transition: "all 0.2s",
                }}>
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "24px 24px" }}>

        {/* HOY */}
        {activeTab === "hoy" && (
          <div>
            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
              {[
                { label: "Tareas hoy", value: `${doneTodayCount}/${todayTasks.length}`, color: "#60a5fa" },
                { label: "Hábitos completados", value: `${state.habits.filter(h => h.completedDates.includes(today)).length}/${state.habits.length}`, color: "#4ade80" },
                { label: "Metas activas", value: state.goals.filter(g => !g.done).length, color: "#c084fc" },
              ].map(s => (
                <div key={s.label} style={{
                  background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: "16px",
                  border: "1px solid rgba(255,255,255,0.08)", textAlign: "center",
                }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Quick add task */}
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 16, marginBottom: 20, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 10, fontWeight: 600 }}>➕ Tarea rápida para hoy</div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={newTask.text}
                  onChange={e => setNewTask(p => ({ ...p, text: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && addTask()}
                  placeholder="¿Qué hay que hacer?"
                  style={{
                    flex: 1, padding: "10px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)",
                    background: "rgba(255,255,255,0.05)", color: "#e2e8f0", fontSize: 14, outline: "none",
                  }}
                />
                <select value={newTask.area} onChange={e => setNewTask(p => ({ ...p, area: e.target.value }))}
                  style={{ padding: "10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "#1e293b", color: "#e2e8f0", fontSize: 13 }}>
                  {AREAS.map(a => <option key={a.id} value={a.id}>{a.emoji} {a.label}</option>)}
                </select>
                <button onClick={addTask} style={{
                  padding: "10px 18px", borderRadius: 8, border: "none", cursor: "pointer",
                  background: "linear-gradient(135deg, #818cf8, #c084fc)", color: "white", fontWeight: 600, fontSize: 14,
                }}>Añadir</button>
              </div>
            </div>

            {/* Today tasks */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 14, color: "#94a3b8", fontWeight: 600, marginBottom: 10 }}>📋 Tareas de hoy</div>
              {todayTasks.length === 0 ? (
                <div style={{ textAlign: "center", color: "#475569", padding: "24px", fontSize: 14 }}>No hay tareas para hoy. ¡Añade una! 🌟</div>
              ) : todayTasks.map(task => {
                const area = getArea(task.area);
                return (
                  <div key={task.id} style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "12px",
                    background: "rgba(255,255,255,0.04)", borderRadius: 10, marginBottom: 6,
                    border: `1px solid ${task.done ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.06)"}`,
                    opacity: task.done ? 0.6 : 1, transition: "all 0.2s",
                  }}>
                    <button onClick={() => toggleTask(task.id)} style={{
                      width: 22, height: 22, borderRadius: "50%", border: `2px solid ${area.color}`,
                      background: task.done ? area.color : "transparent", cursor: "pointer", flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
                    }}>{task.done ? "✓" : ""}</button>
                    <span style={{ flex: 1, fontSize: 14, textDecoration: task.done ? "line-through" : "none", color: task.done ? "#475569" : "#e2e8f0" }}>{task.text}</span>
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: area.color + "22", color: area.color }}>{area.emoji} {area.label}</span>
                    <button onClick={() => deleteTask(task.id)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 16 }}>×</button>
                  </div>
                );
              })}
            </div>

            {/* Today habits */}
            <div>
              <div style={{ fontSize: 14, color: "#94a3b8", fontWeight: 600, marginBottom: 10 }}>🔄 Hábitos de hoy</div>
              {state.habits.length === 0 ? (
                <div style={{ textAlign: "center", color: "#475569", padding: "24px", fontSize: 14 }}>Sin hábitos configurados. ¡Ve a la pestaña Hábitos! 💪</div>
              ) : state.habits.map(habit => {
                const done = habit.completedDates.includes(today);
                const area = getArea(habit.area);
                return (
                  <div key={habit.id} onClick={() => toggleHabit(habit.id)} style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "12px",
                    background: done ? `${area.color}15` : "rgba(255,255,255,0.04)",
                    borderRadius: 10, marginBottom: 6, cursor: "pointer",
                    border: `1px solid ${done ? area.color + "44" : "rgba(255,255,255,0.06)"}`,
                    transition: "all 0.2s",
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%", border: `2px solid ${area.color}`,
                      background: done ? area.color : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
                    }}>{done ? "✓" : area.emoji}</div>
                    <span style={{ flex: 1, fontSize: 14 }}>{habit.text}</span>
                    <span style={{ fontSize: 12, color: "#facc15" }}>🔥 {habit.streak}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAREAS */}
        {activeTab === "tareas" && (
          <div>
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 16, marginBottom: 20, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 10, fontWeight: 600 }}>➕ Nueva tarea</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  value={newTask.text}
                  onChange={e => setNewTask(p => ({ ...p, text: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && addTask()}
                  placeholder="Descripción de la tarea..."
                  style={{ flex: 1, minWidth: 180, padding: "10px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#e2e8f0", fontSize: 14, outline: "none" }}
                />
                <select value={newTask.area} onChange={e => setNewTask(p => ({ ...p, area: e.target.value }))}
                  style={{ padding: "10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "#1e293b", color: "#e2e8f0", fontSize: 13 }}>
                  {AREAS.map(a => <option key={a.id} value={a.id}>{a.emoji} {a.label}</option>)}
                </select>
                <select value={newTask.priority} onChange={e => setNewTask(p => ({ ...p, priority: e.target.value }))}
                  style={{ padding: "10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "#1e293b", color: "#e2e8f0", fontSize: 13 }}>
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
                <button onClick={addTask} style={{ padding: "10px 18px", borderRadius: 8, border: "none", cursor: "pointer", background: "linear-gradient(135deg, #818cf8, #c084fc)", color: "white", fontWeight: 600 }}>Añadir</button>
              </div>
            </div>

            {/* Filter */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              <button onClick={() => setFilter("todas")} style={{ padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer", background: filter === "todas" ? "#818cf8" : "rgba(255,255,255,0.08)", color: filter === "todas" ? "white" : "#94a3b8", fontSize: 13 }}>Todas</button>
              {AREAS.map(a => (
                <button key={a.id} onClick={() => setFilter(a.id)} style={{ padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer", background: filter === a.id ? a.color : "rgba(255,255,255,0.08)", color: filter === a.id ? "#0f172a" : "#94a3b8", fontSize: 13 }}>{a.emoji} {a.label}</button>
              ))}
            </div>

            {filteredTasks.length === 0 ? (
              <div style={{ textAlign: "center", color: "#475569", padding: "40px", fontSize: 14 }}>Sin tareas. ¡Todo en orden! ✨</div>
            ) : filteredTasks.sort((a, b) => {
              const p = { Alta: 0, Media: 1, Baja: 2 };
              return (p[a.priority] - p[b.priority]) || (a.done - b.done);
            }).map(task => {
              const area = getArea(task.area);
              const priorityColor = { Alta: "#ef4444", Media: "#facc15", Baja: "#4ade80" }[task.priority];
              return (
                <div key={task.id} style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "13px",
                  background: "rgba(255,255,255,0.04)", borderRadius: 10, marginBottom: 6,
                  border: "1px solid rgba(255,255,255,0.06)", opacity: task.done ? 0.5 : 1,
                }}>
                  <button onClick={() => toggleTask(task.id)} style={{
                    width: 22, height: 22, borderRadius: "50%", border: `2px solid ${area.color}`,
                    background: task.done ? area.color : "transparent", cursor: "pointer", flexShrink: 0,
                    fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>{task.done ? "✓" : ""}</button>
                  <span style={{ flex: 1, fontSize: 14, textDecoration: task.done ? "line-through" : "none" }}>{task.text}</span>
                  <span style={{ fontSize: 10, color: priorityColor, border: `1px solid ${priorityColor}44`, padding: "2px 7px", borderRadius: 20 }}>{task.priority}</span>
                  <span style={{ fontSize: 11, color: "#475569" }}>{task.date === today ? "Hoy" : task.date}</span>
                  <button onClick={() => deleteTask(task.id)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 18 }}>×</button>
                </div>
              );
            })}
          </div>
        )}

        {/* HABITOS */}
        {activeTab === "habitos" && (
          <div>
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 16, marginBottom: 20, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 10, fontWeight: 600 }}>➕ Nuevo hábito</div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={newHabit.text}
                  onChange={e => setNewHabit(p => ({ ...p, text: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && addHabit()}
                  placeholder="Ej: Meditar 10 minutos..."
                  style={{ flex: 1, padding: "10px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#e2e8f0", fontSize: 14, outline: "none" }}
                />
                <select value={newHabit.area} onChange={e => setNewHabit(p => ({ ...p, area: e.target.value }))}
                  style={{ padding: "10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "#1e293b", color: "#e2e8f0", fontSize: 13 }}>
                  {AREAS.map(a => <option key={a.id} value={a.id}>{a.emoji} {a.label}</option>)}
                </select>
                <button onClick={addHabit} style={{ padding: "10px 18px", borderRadius: 8, border: "none", cursor: "pointer", background: "linear-gradient(135deg, #818cf8, #c084fc)", color: "white", fontWeight: 600 }}>Añadir</button>
              </div>
            </div>

            {state.habits.length === 0 ? (
              <div style={{ textAlign: "center", color: "#475569", padding: "40px", fontSize: 14 }}>Crea tu primer hábito y empieza a construir tu mejor versión 💪</div>
            ) : state.habits.map(habit => {
              const done = habit.completedDates.includes(today);
              const area = getArea(habit.area);
              const last7 = Array.from({ length: 7 }, (_, i) => {
                const d = new Date(); d.setDate(d.getDate() - (6 - i));
                return d.toISOString().split("T")[0];
              });
              return (
                <div key={habit.id} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 16, marginBottom: 10, border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <button onClick={() => toggleHabit(habit.id)} style={{
                      width: 32, height: 32, borderRadius: "50%", border: `2px solid ${area.color}`,
                      background: done ? area.color : "transparent", cursor: "pointer", fontSize: 16,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>{done ? "✓" : area.emoji}</button>
                    <span style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>{habit.text}</span>
                    <span style={{ fontSize: 18 }}>🔥</span>
                    <span style={{ fontWeight: 700, color: "#facc15", fontSize: 18 }}>{habit.streak}</span>
                    <span style={{ fontSize: 12, color: "#475569" }}>días</span>
                    <button onClick={() => deleteHabit(habit.id)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 18 }}>×</button>
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    {last7.map(d => (
                      <div key={d} style={{ flex: 1, height: 8, borderRadius: 4, background: habit.completedDates.includes(d) ? area.color : "rgba(255,255,255,0.08)" }} title={d} />
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>Últimos 7 días</div>
                </div>
              );
            })}
          </div>
        )}

        {/* METAS */}
        {activeTab === "metas" && (
          <div>
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 16, marginBottom: 20, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 10, fontWeight: 600 }}>➕ Nueva meta</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  value={newGoal.text}
                  onChange={e => setNewGoal(p => ({ ...p, text: e.target.value }))}
                  placeholder="¿Qué quieres lograr?"
                  style={{ flex: 1, minWidth: 180, padding: "10px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#e2e8f0", fontSize: 14, outline: "none" }}
                />
                <select value={newGoal.area} onChange={e => setNewGoal(p => ({ ...p, area: e.target.value }))}
                  style={{ padding: "10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "#1e293b", color: "#e2e8f0", fontSize: 13 }}>
                  {AREAS.map(a => <option key={a.id} value={a.id}>{a.emoji} {a.label}</option>)}
                </select>
                <input type="date" value={newGoal.deadline} onChange={e => setNewGoal(p => ({ ...p, deadline: e.target.value }))}
                  style={{ padding: "10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "#1e293b", color: "#e2e8f0", fontSize: 13 }} />
                <button onClick={addGoal} style={{ padding: "10px 18px", borderRadius: 8, border: "none", cursor: "pointer", background: "linear-gradient(135deg, #818cf8, #c084fc)", color: "white", fontWeight: 600 }}>Añadir</button>
              </div>
            </div>

            {state.goals.length === 0 ? (
              <div style={{ textAlign: "center", color: "#475569", padding: "40px", fontSize: 14 }}>Define tus metas y traza el camino hacia ellas 🚀</div>
            ) : state.goals.map(goal => {
              const area = getArea(goal.area);
              const daysLeft = goal.deadline ? Math.ceil((new Date(goal.deadline) - new Date()) / 86400000) : null;
              return (
                <div key={goal.id} style={{
                  background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 16, marginBottom: 10,
                  border: `1px solid ${goal.done ? "#4ade8033" : "rgba(255,255,255,0.08)"}`,
                }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
                    <span style={{ fontSize: 20 }}>{area.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4, textDecoration: goal.done ? "line-through" : "none", color: goal.done ? "#475569" : "#e2e8f0" }}>{goal.text}</div>
                      <div style={{ display: "flex", gap: 8, fontSize: 12, color: "#64748b" }}>
                        <span style={{ color: area.color }}>{area.label}</span>
                        {goal.deadline && <span style={{ color: daysLeft < 7 ? "#ef4444" : "#64748b" }}>📅 {daysLeft !== null ? (daysLeft > 0 ? `${daysLeft} días` : "¡Vencida!") : goal.deadline}</span>}
                        {goal.done && <span style={{ color: "#4ade80" }}>✅ ¡Completada!</span>}
                      </div>
                    </div>
                    <button onClick={() => deleteGoal(goal.id)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 18 }}>×</button>
                  </div>
                  <div style={{ marginBottom: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748b", marginBottom: 4 }}>
                      <span>Progreso</span><span style={{ color: area.color, fontWeight: 700 }}>{goal.progress}%</span>
                    </div>
                    <div style={{ height: 8, background: "rgba(255,255,255,0.08)", borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${goal.progress}%`, background: `linear-gradient(90deg, ${area.color}88, ${area.color})`, borderRadius: 4, transition: "width 0.3s" }} />
                    </div>
                  </div>
                  <input type="range" min={0} max={100} value={goal.progress}
                    onChange={e => updateGoalProgress(goal.id, e.target.value)}
                    style={{ width: "100%", accentColor: area.color }} />
                </div>
              );
            })}
          </div>
        )}

        {/* NOTAS */}
        {activeTab === "notas" && (
          <div>
            <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 10, fontWeight: 600 }}>📝 Notas libres</div>
            <textarea
              value={state.notes}
              onChange={e => setState(s => ({ ...s, notes: e.target.value }))}
              placeholder="Escribe aquí tus pensamientos, ideas, reflexiones... Este espacio es tuyo 🌿"
              style={{
                width: "100%", minHeight: 400, padding: 16, borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)",
                color: "#e2e8f0", fontSize: 15, lineHeight: 1.7, outline: "none", resize: "vertical",
                fontFamily: "inherit", boxSizing: "border-box",
              }}
            />
            <div style={{ fontSize: 12, color: "#334155", marginTop: 8, textAlign: "right" }}>
              {state.notes.length} caracteres · Guardado automáticamente
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
