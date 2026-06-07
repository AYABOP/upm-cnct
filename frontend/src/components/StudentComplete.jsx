import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/dashboard-modern.css";

const Icons = {
  dashboard: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/></svg>),
  calendar: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>),
  fileText: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>),
  absence: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>),
  book: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>),
  message: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>),
  payments: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>),
  bell: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>),
  user: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>),
  logout: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  home: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>),
  menu: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>),
  chevronDown: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>),
  chevronRight: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>),
  search: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>),
  send: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>),
  upload: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>),
  check: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>),
  clock: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>),
  x: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>),
  download: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>),
  bot: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg>),
  announcement: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 11l18-5v12L3 14v-3z"/><path d="M11.8 10.9c-.2.2-.3.5-.3.8 0 .8.8 1.5 1.5 1.5h.5v.5c0 .6.4 1 1 1h.3"/></svg>),
  news: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"/><path d="M9 7h6"/><path d="M9 11h6"/><path d="M9 15h4"/></svg>),
  event: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><path d="M8 14v.01"/><path d="M12 14v.01"/><path d="M16 14v.01"/><path d="M8 18v.01"/><path d="M12 18v.01"/></svg>),
  car: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>),
  building: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18"/><path d="M5 21V7l8-4 8 4v14"/><path d="M8 11v6"/><path d="M12 11v6"/><path d="M16 11v6"/></svg>),
  grid: (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>),
};

const getInitials = (n) => String(n || "E").split(" ").filter(Boolean).slice(0, 2).map(p => p[0]).join("").toUpperCase();
const formatDate = (v) => { if (!v) return "-"; const d = new Date(v); return Number.isNaN(d.getTime()) ? "-" : new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(d); };
const getStatusTone = (v) => { const n = String(v || "").toLowerCase(); if (n.includes("pay") || n.includes("jour") || n.includes("valide") || n.includes("présent") || n.includes("justif")) return "green"; if (n.includes("retard") || n.includes("absent") || n.includes("non")) return "red"; if (n.includes("attente") || n.includes("partiel")) return "orange"; return "gray"; };

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:1337/api/v1";
const api = {
  async request(e, o = {}) { const auth = JSON.parse(localStorage.getItem("upm-auth") || "{}"); const t = auth?.token; const r = await fetch(`${API_BASE_URL}${e}`, { ...o, headers: { "Content-Type": "application/json", ...(t && { Authorization: `Bearer ${t}` }), ...o.headers } }); if (!r.ok) { const err = await r.json().catch(() => ({})); throw new Error(err.message || `HTTP ${r.status}`); } return r.json(); },
  get: (e) => api.request(e, { method: "GET" }),
  post: (e, d) => api.request(e, { method: "POST", body: JSON.stringify(d) }),
  put: (e, d) => api.request(e, { method: "PUT", body: JSON.stringify(d) }),
};

const Toast = ({ m, t = "success", onClose }) => { useEffect(() => { const tm = setTimeout(onClose, 3000); return () => clearTimeout(tm); }, [onClose]); return <div className={`dm-toast ${t}`}>{m}</div>; };
const Badge = ({ c, t }) => <span className={`dm-badge ${t}`}>{c}</span>;
const Kpi = ({ i, t, l, v, h }) => { const I = Icons[i] || Icons.dashboard; return (<div className="dm-kpi-card" style={{ animation: "fadeInUp 0.5s ease" }}><div className={`dm-kpi-icon ${t}`}><I width={22} height={22} /></div><div className="dm-kpi-content"><div className="dm-kpi-label">{l}</div><div className="dm-kpi-value">{v}</div>{h && <div className="dm-kpi-hint">{h}</div>}</div></div>); };

const navItems = [
  { s: "dashboard", l: "Tableau de bord", i: "dashboard" },
  { s: "emploi-du-temps", l: "Emploi du temps", i: "calendar" },
  { s: "notes", l: "Notes", i: "fileText" },
  { s: "absences", l: "Absences", i: "absence" },
  { s: "cours", l: "Cours", i: "book" },
  { s: "amis", l: "Amis", i: "users" },
  { s: "messages", l: "Messages", i: "message" },
  { s: "paiements", l: "Paiements", i: "payments" },
];
const getRoute = (s) => s === "dashboard" ? "/dashboard/etudiant" : `/dashboard/etudiant/${s}`;

// Smart Chat with predefined questions
const SmartChat = ({ data, onSend }) => {
  const [activeConv, setActiveConv] = useState(null);
  const [newMsg, setNewMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [showQuickQuestions, setShowQuickQuestions] = useState(true);
  const messagesEndRef = useRef(null);
  const quickQuestions = [
    { id: "next-course", text: "Quand est mon prochain cours ?", icon: "calendar" },
    { id: "my-grades", text: "Quelles sont mes notes ?", icon: "fileText" },
    { id: "payment-status", text: "Quel est mon solde de paiement ?", icon: "payments" },
    { id: "absence-count", text: "Combien d'absences ai-je ?", icon: "absence" },
    { id: "my-average", text: "Quelle est ma moyenne ?", icon: "fileText" },
  ];

  const handleQuickQuestion = async (q) => {
    setShowQuickQuestions(false);
    let response = "";
    switch (q.id) {
      case "next-course":
        const nextCourse = data.emploiDuTemps?.find(c => new Date(c.date) > new Date());
        response = nextCourse ? `Votre prochain cours est ${nextCourse.matiere} le ${nextCourse.jour} à ${nextCourse.heure} en salle ${nextCourse.salle}.` : "Aucun cours à venir trouvé.";
        break;
      case "my-grades":
        const grades = data.grades || [];
        response = grades.length ? `Vous avez ${grades.length} notes enregistrées. Votre moyenne est de ${(grades.reduce((s, g) => s + (Number(g.note) || 0), 0) / grades.length).toFixed(2)}/20.` : "Aucune note disponible pour le moment.";
        break;
      case "payment-status":
        const payments = data.payments || [];
        const total = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
        const paid = payments.filter(p => getStatusTone(p.status) === "green").reduce((s, p) => s + (Number(p.amount) || 0), 0);
        response = `Votre solde: ${paid.toLocaleString("fr-FR")} MAD payés sur ${total.toLocaleString("fr-FR")} MAD. Reste: ${(total - paid).toLocaleString("fr-FR")} MAD.`;
        break;
      case "absence-count":
        const absences = data.absences || [];
        const unjustified = absences.filter(a => !a.justifie).length;
        response = `Vous avez ${absences.length} absence(s), dont ${unjustified} non justifiée(s).`;
        break;
      case "my-average":
        const allGrades = data.grades || [];
        const avg = allGrades.length ? (allGrades.reduce((s, g) => s + (Number(g.note) || 0), 0) / allGrades.length).toFixed(2) : "-";
        response = `Votre moyenne générale est de ${avg}/20.`;
        break;
      default:
        response = "Je ne peux pas répondre à cette question pour le moment.";
    }
    // Add user question and bot response
    const userMsg = { id: Date.now(), content: q.text, isMe: true, time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) };
    const botMsg = { id: Date.now() + 1, content: response, isMe: false, isBot: true, time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) };
    onSend(userMsg);
    setTimeout(() => onSend(botMsg), 500);
  };

  const handleSend = async () => {
    if (!newMsg.trim()) return;
    setSending(true);
    const msg = { id: Date.now(), content: newMsg, isMe: true, time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) };
    onSend(msg);
    setNewMsg("");
    setTimeout(() => setSending(false), 300);
  };

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [data.messages]);

  return (
    <div>
      <div className="dm-page-header-compact"><h1 className="dm-page-title-sm">Messagerie</h1><p className="dm-page-subtitle">Conversations et echanges</p></div>
      <div className="dm-grid-2" style={{ gridTemplateColumns: "300px 1fr", height: "calc(100vh - 200px)" }}>
        {/* Sidebar */}
        <div className="dm-card dm-card-elevated" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div className="dm-card-header" style={{ padding: "16px" }}><h3 className="dm-card-title" style={{ fontSize: "var(--dm-font-sm)" }}>Conversations</h3></div>
          <div style={{ overflowY: "auto", flex: 1 }}>
            {(data.conversations || []).map(c => (
              <div key={c.id} onClick={() => setActiveConv(c)} className={`dm-conv-item ${activeConv?.id === c.id ? "active" : ""}`}>
                <div className="dm-avatar sm">{getInitials(c.name)}</div>
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: c.unread ? 600 : 500, fontSize: "var(--dm-font-sm)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div><div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.lastMessage}</div></div>
                {c.unread && <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--dm-primary)" }} />}
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="dm-card dm-card-elevated" style={{ display: "flex", flexDirection: "column" }}>
          {activeConv ? (
            <>
              <div className="dm-card-header" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px" }}>
                <div className="dm-avatar sm" style={activeConv.isBot ? { background: "linear-gradient(135deg, #8b5cf6, #7c3aed)" } : {}}>{activeConv.isBot ? <Icons.bot width={16} height={16} /> : getInitials(activeConv.name)}</div>
                <h3 className="dm-card-title" style={{ margin: 0, fontSize: "var(--dm-font-md)" }}>{activeConv.name}</h3>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px", background: "var(--dm-bg)" }}>
                {/* Quick Questions */}
                {activeConv.isBot && showQuickQuestions && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
                    <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)", textAlign: "center" }}>Questions rapides</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }}>
                      {quickQuestions.map(q => (
                        <button key={q.id} onClick={() => handleQuickQuestion(q)} className="dm-quick-question">
                          <span>{q.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {/* Messages */}
                {(data.messages || []).filter(m => m.conversationId === activeConv.id || (activeConv.isBot && m.isBot)).map(m => (
                  <div key={m.id} style={{ alignSelf: m.isMe ? "flex-end" : "flex-start", maxWidth: "75%", display: "flex", flexDirection: m.isMe ? "row-reverse" : "row", alignItems: "flex-end", gap: "8px" }}>
                    {!m.isMe && <div className="dm-avatar sm" style={m.isBot ? { background: "linear-gradient(135deg, #8b5cf6, #7c3aed)" } : {}}>{m.isBot ? <Icons.bot width={14} height={14} /> : getInitials(activeConv.name)}</div>}
                    <div style={{ padding: "12px 16px", borderRadius: m.isMe ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: m.isMe ? "var(--dm-primary)" : "white", color: m.isMe ? "white" : "var(--dm-text)", fontSize: "var(--dm-font-sm)", boxShadow: "var(--dm-shadow-sm)", border: m.isMe ? "none" : "1px solid var(--dm-border)" }}>
                      <div>{m.content}</div>
                      <div style={{ fontSize: "var(--dm-font-xs)", opacity: 0.7, marginTop: "4px", textAlign: m.isMe ? "right" : "left" }}>{m.time}</div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div style={{ padding: "16px", borderTop: "1px solid var(--dm-border)", display: "flex", gap: "12px", background: "white" }}>
                <input className="dm-input" placeholder="Écrire un message..." value={newMsg} onChange={e => setNewMsg(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend()} />
                <button className="dm-btn dm-btn-primary dm-btn-icon" onClick={handleSend} disabled={sending}><Icons.send width={18} height={18} /></button>
              </div>
            </>
          ) : (
            <div className="dm-empty" style={{ flex: 1, display: "grid", placeItems: "center" }}>
              <div style={{ textAlign: "center" }}><Icons.message width={48} height={48} style={{ color: "var(--dm-text-muted)", marginBottom: "16px" }} /><p className="dm-empty-title">Sélectionnez une conversation</p><p className="dm-empty-text">Choisissez un contact pour afficher le chat.</p></div>
            </div>
          )}
        </div>
      </div>
      <style>{`
        .dm-conv-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; cursor: pointer; transition: all 0.2s ease; border-left: 3px solid transparent; }
        .dm-conv-item:hover { background: var(--dm-surface-hover); }
        .dm-conv-item.active { background: var(--dm-surface-hover); border-left-color: var(--dm-primary); }
        .dm-quick-question { padding: 8px 12px; border-radius: var(--dm-radius-full); border: 1px solid var(--dm-border); background: white; color: var(--dm-text); fontSize: var(--dm-font-xs); cursor: pointer; transition: all 0.2s ease; }
        .dm-quick-question:hover { background: var(--dm-primary-light); border-color: var(--dm-primary); color: var(--dm-primary-dark); }
      `}</style>
    </div>
  );
};

// Extend Icons with friendship icons
Icons.users = (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>);
Icons.heart = (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>);
Icons.userPlus = (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>);
Icons.userCheck = (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>);
Icons.userX = (p) => (<svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="18" y1="8" x2="23" y2="13"/><line x1="23" y1="8" x2="18" y2="13"/></svg>);

// Friendship System Component
const FriendshipView = ({ data, onUpdate }) => {
  const [activeTab, setActiveTab] = useState("friends");
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const res = await api.get(`/students?search=${searchQuery}`);
      setStudents(res.data || res || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const sendRequest = async (userId) => {
    try {
      await api.post(`/friendships/request/${userId}`);
      onUpdate();
    } catch (e) {
      console.error(e);
    }
  };

  const acceptRequest = async (id) => {
    try {
      await api.post(`/friendships/accept/${id}`);
      onUpdate();
    } catch (e) {
      console.error(e);
    }
  };

  const rejectRequest = async (id) => {
    try {
      await api.post(`/friendships/reject/${id}`);
      onUpdate();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div>
      <div className="dm-page-header-compact">
        <div><h1 className="dm-page-title-sm">Mes Amis</h1><p className="dm-page-subtitle">Gérez vos amitiés et demandes</p></div>
      </div>
      <div className="dm-tabs">
        <button className={`dm-tab ${activeTab === "friends" ? "active" : ""}`} onClick={() => setActiveTab("friends")}>Amis ({data.friends?.length || 0})</button>
        <button className={`dm-tab ${activeTab === "received" ? "active" : ""}`} onClick={() => setActiveTab("received")}>Reçues ({data.friendRequests?.received?.length || 0})</button>
        <button className={`dm-tab ${activeTab === "sent" ? "active" : ""}`} onClick={() => setActiveTab("sent")}>Envoyées ({data.friendRequests?.sent?.length || 0})</button>
        <button className={`dm-tab ${activeTab === "add" ? "active" : ""}`} onClick={() => setActiveTab("add")}>Ajouter</button>
      </div>

      {activeTab === "friends" && (
        <div className="dm-card dm-card-elevated">
          <div className="dm-card-body">
            {data.friends?.length > 0 ? data.friends.map(f => (
              <div key={f.friendshipId} className="dm-friend-item">
                <div className="dm-avatar">{getInitials(`${f.friend.firstName} ${f.friend.lastName}`)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{f.friend.firstName} {f.friend.lastName}</div>
                  <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{f.friend.niveau} - {f.friend.filiereLabel}</div>
                </div>
                <button className="dm-btn dm-btn-sm dm-btn-secondary" onClick={() => {}}>Message</button>
              </div>
            )) : <div className="dm-empty"><Icons.users width={48} height={48} /><p className="dm-empty-title">Aucun ami</p><p className="dm-empty-text">Commencez à ajouter des amis !</p></div>}
          </div>
        </div>
      )}

      {activeTab === "received" && (
        <div className="dm-card dm-card-elevated">
          <div className="dm-card-body">
            {data.friendRequests?.received?.length > 0 ? data.friendRequests.received.map(r => (
              <div key={r.friendshipId} className="dm-friend-item">
                <div className="dm-avatar">{getInitials(`${r.requester.firstName} ${r.requester.lastName}`)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{r.requester.firstName} {r.requester.lastName}</div>
                  <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{r.requester.niveau}</div>
                </div>
                <button className="dm-btn dm-btn-sm dm-btn-primary" onClick={() => acceptRequest(r.friendshipId)}><Icons.check width={14} height={14} /></button>
                <button className="dm-btn dm-btn-sm dm-btn-danger" onClick={() => rejectRequest(r.friendshipId)}><Icons.x width={14} height={14} /></button>
              </div>
            )) : <div className="dm-empty"><p className="dm-empty-title">Aucune demande</p></div>}
          </div>
        </div>
      )}

      {activeTab === "add" && (
        <div className="dm-card dm-card-elevated">
          <div className="dm-card-header"><h3 className="dm-card-title">Rechercher des étudiants</h3></div>
          <div className="dm-card-body">
            <div className="dm-search-bar">
              <input className="dm-input" placeholder="Nom, email ou matricule..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()} />
              <button className="dm-btn dm-btn-primary" onClick={handleSearch}><Icons.search width={16} height={16} /></button>
            </div>
            {loading ? <div className="dm-loading">Recherche...</div> : (
              <div style={{ marginTop: "16px" }}>
                {students.map(s => (
                  <div key={s.id} className="dm-friend-item">
                    <div className="dm-avatar">{getInitials(s.name)}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500 }}>{s.name}</div>
                      <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{s.niveau} - {s.filiere}</div>
                    </div>
                    <button className="dm-btn dm-btn-sm dm-btn-primary" onClick={() => sendRequest(s.id)}><Icons.userPlus width={14} height={14} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .dm-tabs { display: flex; gap: 8px; margin-bottom: 20px; border-bottom: 1px solid var(--dm-border); padding-bottom: 12px; }
        .dm-tab { padding: 8px 16px; border-radius: var(--dm-radius); border: none; background: transparent; color: var(--dm-text-muted); cursor: pointer; fontSize: var(--dm-font-sm); transition: all 0.2s; }
        .dm-tab:hover { background: var(--dm-surface-hover); color: var(--dm-text); }
        .dm-tab.active { background: var(--dm-primary-light); color: var(--dm-primary); fontWeight: 500; }
        .dm-friend-item { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: var(--dm-radius); border-bottom: 1px solid var(--dm-border); transition: all 0.2s; }
        .dm-friend-item:hover { background: var(--dm-surface-hover); }
        .dm-friend-item:last-child { border-bottom: none; }
        .dm-search-bar { display: flex; gap: 8px; }
      `}</style>
    </div>
  );
};

// All Views
const EmploiDuTempsView = ({ data }) => (
  <div>
    <div className="dm-page-header-compact"><h1 className="dm-page-title-sm">Emploi du Temps</h1><p className="dm-page-subtitle">Vos cours de la semaine</p></div>
    <div className="dm-card dm-card-elevated">
      <div className="dm-card-body">
        {data.emploiDuTemps?.length > 0 ? data.emploiDuTemps.map((c, i) => (
          <div key={i} className="dm-schedule-item" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="dm-schedule-time"><Icons.clock width={16} height={16} /> {c.heure}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>{c.matiere}</div>
              <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{c.professeur} - Salle {c.salle}</div>
            </div>
            <Badge c={c.jour} t="blue" />
          </div>
        )) : <div className="dm-empty"><Icons.calendar width={48} height={48} /><p className="dm-empty-title">Aucun cours cette semaine</p></div>}
      </div>
    </div>
    <style>{`
      .dm-schedule-item { display: flex; align-items: center; gap: 16px; padding: 16px; border-radius: var(--dm-radius); border-bottom: 1px solid var(--dm-border); animation: fadeInUp 0.3s ease both; }
      .dm-schedule-item:hover { background: var(--dm-surface-hover); }
      .dm-schedule-time { display: flex; align-items: center; gap: 6px; fontWeight: 500; color: var(--dm-primary); minWidth: 80px; }
    `}</style>
  </div>
);

const NotesView = ({ data }) => {
  const notes = data.grades || [];
  const moyenne = notes.length ? (notes.reduce((s, n) => s + (Number(n.note) || 0), 0) / notes.length).toFixed(2) : "-";
  return (
    <div>
      <div className="dm-page-header-compact"><div><h1 className="dm-page-title-sm">Mes Notes</h1><p className="dm-page-subtitle">Moyenne générale: <strong>{moyenne}/20</strong></p></div></div>
      <div className="dm-card dm-card-elevated">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table dm-table-hover">
              <thead><tr><th>Matière</th><th>Note</th><th>Coefficient</th><th>Date</th></tr></thead>
              <tbody>
                {notes.map((n, i) => (
                  <tr key={i} style={{ animationDelay: `${i * 0.05}s` }} className="dm-fade-in-row">
                    <td><strong>{n.matiere}</strong></td>
                    <td><span className={`dm-grade ${Number(n.note) >= 10 ? "pass" : "fail"}`}>{n.note}/20</span></td>
                    <td>{n.coefficient || 1}</td>
                    <td>{formatDate(n.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!notes.length && <div className="dm-empty"><Icons.fileText width={48} height={48} /><p className="dm-empty-title">Aucune note disponible</p></div>}
        </div>
      </div>
      <style>{`.dm-grade { padding: 4px 8px; borderRadius: var(--dm-radius-sm); fontWeight: 600; fontSize: var(--dm-font-sm); } .dm-grade.pass { background: #dcfce7; color: #166534; } .dm-grade.fail { background: #fee2e2; color: #991b1b; }`}</style>
    </div>
  );
};

const AbsencesView = ({ data, onJustify }) => (
  <div>
    <div className="dm-page-header-compact"><h1 className="dm-page-title-sm">Mes Absences</h1><p className="dm-page-subtitle">Suivi de vos absences</p></div>
    <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: "20px" }}>
      <Kpi i="absence" t="blue" l="Total" v={data.absences?.length || 0} />
      <Kpi i="absence" t="red" l="Non justifiées" v={data.absences?.filter(a => !a.justifie).length || 0} />
      <Kpi i="check" t="green" l="Justifiées" v={data.absences?.filter(a => a.justifie).length || 0} />
    </div>
    <div className="dm-card dm-card-elevated">
      <div className="dm-card-body">
        {data.absences?.length > 0 ? data.absences.map((a, i) => (
          <div key={i} className="dm-absence-item" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="dm-absence-date">
              <div style={{ fontWeight: 600 }}>{formatDate(a.date)}</div>
              <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{a.cours}</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>{a.motif || "Absence non justifiée"}</div>
            </div>
            <Badge c={a.justifie ? "Justifiée" : "Non justifiée"} t={a.justifie ? "green" : "red"} />
            {!a.justifie && <button className="dm-btn dm-btn-sm dm-btn-secondary">Justifier</button>}
          </div>
        )) : <div className="dm-empty"><Icons.absence width={48} height={48} /><p className="dm-empty-title">Aucune absence enregistrée</p><p className="dm-empty-text">Parfait ! Toutes vos présences sont en règle.</p></div>}
      </div>
    </div>
    <style>{`
      .dm-absence-item { display: flex; align-items: center; gap: 16px; padding: 16px; border-radius: var(--dm-radius); border-bottom: 1px solid var(--dm-border); animation: fadeInUp 0.3s ease both; }
      .dm-absence-item:hover { background: var(--dm-surface-hover); }
      .dm-absence-date { minWidth: 100px; }
    `}</style>
  </div>
);

const CoursView = ({ data }) => (
  <div>
    <div className="dm-page-header-compact"><h1 className="dm-page-title-sm">Mes Cours</h1><p className="dm-page-subtitle">Documents et ressources pédagogiques</p></div>
    <div className="dm-card dm-card-elevated">
      <div className="dm-card-body">
        {data.cours?.length > 0 ? data.cours.map((c, i) => (
          <div key={i} className="dm-course-item" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="dm-course-icon"><Icons.book width={24} height={24} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>{c.titre}</div>
              <div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{c.professeur} - {c.matiere}</div>
            </div>
            <button className="dm-btn dm-btn-sm dm-btn-secondary"><Icons.download width={14} height={14} /> Télécharger</button>
          </div>
        )) : <div className="dm-empty"><Icons.book width={48} height={48} /><p className="dm-empty-title">Aucun cours disponible</p></div>}
      </div>
    </div>
    <style>{`
      .dm-course-item { display: flex; align-items: center; gap: 12px; padding: 16px; border-radius: var(--dm-radius); border-bottom: 1px solid var(--dm-border); animation: fadeInUp 0.3s ease both; }
      .dm-course-item:hover { background: var(--dm-surface-hover); }
      .dm-course-icon { width: 40px; height: 40px; border-radius: var(--dm-radius); background: var(--dm-primary-light); color: var(--dm-primary); display: grid; place-items: center; }
    `}</style>
  </div>
);

const PaiementsView = ({ data }) => {
  const payments = data.payments || [];
  const total = payments.reduce((s, p) => s + (Number(p.montant) || 0), 0);
  const paid = payments.filter(p => getStatusTone(p.statut) === "green").reduce((s, p) => s + (Number(p.montant) || 0), 0);
  return (
    <div>
      <div className="dm-page-header-compact"><h1 className="dm-page-title-sm">Mes Paiements</h1><p className="dm-page-subtitle">Suivi de vos frais de scolarité</p></div>
      <div className="dm-kpi-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: "20px" }}>
        <Kpi i="payments" t="blue" l="Total" v={`${total.toLocaleString("fr-FR")} MAD`} />
        <Kpi i="check" t="green" l="Payé" v={`${paid.toLocaleString("fr-FR")} MAD`} />
        <Kpi i="clock" t="orange" l="Reste" v={`${(total - paid).toLocaleString("fr-FR")} MAD`} />
      </div>
      <div className="dm-card dm-card-elevated">
        <div className="dm-card-body">
          <div className="dm-table-wrap">
            <table className="dm-table dm-table-hover">
              <thead><tr><th>Mois</th><th>Montant</th><th>Statut</th><th>Date</th></tr></thead>
              <tbody>
                {payments.map((p, i) => (
                  <tr key={i} style={{ animationDelay: `${i * 0.05}s` }} className="dm-fade-in-row">
                    <td>{p.mois}</td>
                    <td>{p.montant?.toLocaleString("fr-FR")} MAD</td>
                    <td><Badge c={p.statut} t={getStatusTone(p.statut)} /></td>
                    <td>{formatDate(p.datePaiement)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!payments.length && <div className="dm-empty"><Icons.payments width={48} height={48} /><p className="dm-empty-title">Aucun paiement enregistré</p></div>}
        </div>
      </div>
    </div>
  );
};

// Other Views
const DashboardView = ({ data, onNavigate }) => {
  const notes = data.grades || [];
  const moyenne = notes.length ? (notes.reduce((s, n) => s + (Number(n.note) || 0), 0) / notes.length).toFixed(2) : "-";
  const absences = data.absences || [];
  const absencesNonJustifiees = absences.filter(a => !a.justifie).length;

  // Données statiques pour Campus et Contenu (prêt pour API future)
  const campusItems = [
    { id: "emploi", label: "Emploi du temps", icon: "calendar", route: "emploi-du-temps", color: "#3D7DB3" },
    { id: "modules", label: "Modules", icon: "book", route: "cours", color: "#8b5cf6" },
    { id: "absences", label: "Absences", icon: "absence", route: "absences", color: "#ef4444" },
    { id: "demandes", label: "Demandes de documents", icon: "fileText", route: "demandes", color: "#216BA5" },
  ];

  const contenuItems = [
    { id: "annonces", label: "Annonces", icon: "announcement", route: "annonces", color: "#f59e0b", badge: "3" },
    { id: "actualites", label: "Actualités", icon: "news", route: "actualites", color: "#6366f1" },
    { id: "evenements", label: "Événements", icon: "event", route: "evenements", color: "#ec4899" },
    { id: "covoiturage", label: "Covoiturage", icon: "car", route: "covoiturage", color: "#14b8a6" },
  ];

  const MenuItem = ({ item, onClick }) => {
    const I = Icons[item.icon] || Icons.fileText;
    return (
      <button
        onClick={onClick}
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          padding: "14px 16px",
          border: "none",
          background: "transparent",
          cursor: "pointer",
          transition: "all 0.2s ease",
          borderBottom: "1px solid #f3f4f6",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "#f9fafb";
          e.currentTarget.style.transform = "translateX(4px)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.transform = "translateX(0)";
        }}
      >
        <div style={{
          width: "36px",
          height: "36px",
          borderRadius: "10px",
          background: `linear-gradient(135deg, ${item.color}20, ${item.color}10)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginRight: "12px",
          flexShrink: 0,
        }}>
          <I width={18} height={18} style={{ color: item.color }} />
        </div>
        <span style={{
          flex: 1,
          fontSize: "14px",
          fontWeight: 500,
          color: "#374151",
          textAlign: "left",
        }}>
          {item.label}
        </span>
        {item.badge && (
          <span style={{
            background: item.color,
            color: "white",
            fontSize: "12px",
            fontWeight: 600,
            padding: "2px 8px",
            borderRadius: "12px",
            marginRight: "8px",
          }}>
            {item.badge}
          </span>
        )}
        <Icons.chevronRight width={16} height={16} style={{ color: "#9ca3af", flexShrink: 0 }} />
      </button>
    );
  };

  const SectionCard = ({ title, children, icon }) => {
    const I = Icons[icon] || Icons.grid;
    return (
      <div style={{
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        overflow: "hidden",
        border: "1px solid #e5e7eb",
      }}>
        <div style={{
          padding: "16px 20px",
          borderBottom: "1px solid #f3f4f6",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}>
          <I width={20} height={20} style={{ color: "#6b7280" }} />
          <h3 style={{
            fontSize: "16px",
            fontWeight: 600,
            color: "#111827",
            margin: 0,
          }}>
            {title}
          </h3>
        </div>
        <div style={{ padding: "8px 0" }}>
          {children}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="dm-hero-section" style={{ background: "linear-gradient(135deg, #3D7DB3 0%, #216BA5 100%)" }}>
        <h1 className="dm-hero-title">Tableau de bord Étudiant</h1>
        <p className="dm-hero-subtitle">Votre espace personnel - Année 2025-2026</p>
      </div>
      <div className="dm-kpi-grid">
        <Kpi i="fileText" t="blue" l="Moyenne générale" v={moyenne} h="Sur toutes les matières" />
        <Kpi i="absence" t={absencesNonJustifiees > 3 ? "red" : "green"} l="Absences" v={absences.length} h={`${absencesNonJustifiees} non justifiées`} />
        <Kpi i="book" t="purple" l="Cours" v={(data.cours || []).length} h="Matières suivies" />
        <Kpi i="payments" t={getStatusTone(data.paymentStatus)} l="Paiement" v={data.paymentStatus || "À jour"} h="Statut financier" />
      </div>

      {/* Sections Campus et Contenu */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "20px",
        marginTop: "24px",
        padding: "0 4px",
      }}>
        <SectionCard title="Campus" icon="building">
          {campusItems.map((item, idx) => (
            <MenuItem
              key={item.id}
              item={item}
              onClick={() => onNavigate?.(item.route)}
            />
          ))}
        </SectionCard>

        <SectionCard title="Contenu" icon="grid">
          {contenuItems.map((item, idx) => (
            <MenuItem
              key={item.id}
              item={item}
              onClick={() => onNavigate?.(item.route)}
            />
          ))}
        </SectionCard>
      </div>
    </div>
  );
};

export default function StudentComplete({ activePage, token, session, authUser, onLogout }) {
  const navigate = useNavigate();
  const [data, setData] = useState({ payments: [], requests: [], grades: [], absences: [], cours: [], emploiDuTemps: [], messages: [], conversations: [], notifications: [] });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ m: "", t: "success" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => { const h = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);

  useEffect(() => {
    let c = false;
    async function load() {
      setLoading(true);
      try {
        const [p, r, g, a, co, e, m, cv, n, f, fr] = await Promise.allSettled([
          api.get("/payments"), api.get("/requests/student"), api.get("/grades/student"),
          api.get("/absences/student"), api.get("/cours/student"), api.get("/emploi-du-temps/student"),
          api.get("/messages"), api.get("/messages/threads"), api.get("/notifications"),
          api.get("/friendships/friends"), api.get("/friendships/pending")
        ]);
        if (c) return;
        const u = (x) => x.value?.data || x.value || [];
        setData({
          payments: u(p), requests: u(r), grades: u(g), absences: u(a), cours: u(co),
          emploiDuTemps: u(e), messages: u(m), conversations: u(cv), notifications: u(n),
          friends: u(f), friendRequests: u(fr)
        });
      } catch (e) { setToast({ m: e.message || "Erreur", t: "error" }); } finally { setLoading(false); }
    }
    load();
    return () => { c = true; };
  }, []);

  const refreshFriendships = async () => {
    try {
      const [f, fr] = await Promise.all([api.get("/friendships/friends"), api.get("/friendships/pending")]);
      setData(d => ({ ...d, friends: f.data || f, friendRequests: fr.data || fr }));
    } catch (e) { console.error(e); }
  };

  const unreadCount = useMemo(() => (data.notifications || []).filter(n => !n.read).length, [data.notifications]);
  const profileName = session?.displayName || authUser?.username || "Étudiant";

  const handleJustify = async (id, file) => {
    const fd = new FormData();
    fd.append("file", file);
    try { await api.post(`/absences/${id}/justify`, fd); setData(d => ({ ...d, absences: d.absences.map(a => a.id === id ? { ...a, justifie: true } : a) })); setToast({ m: "Absence justifiée", t: "success" }); } catch (e) { setToast({ m: e.message || "Erreur", t: "error" }); }
  };

  const handleSendMessage = (msg) => { setData(d => ({ ...d, messages: [...d.messages, msg] })); };

  const renderContent = () => {
    if (loading && activePage === "dashboard") return <div className="dm-loading">Chargement...</div>;
    switch (activePage) {
      case "dashboard": return <DashboardView data={data} onNavigate={(route) => navigate(`/dashboard/etudiant/${route}`)} />;
      case "emploi-du-temps": return <EmploiDuTempsView data={data} />;
      case "notes": return <NotesView data={data} />;
      case "absences": return <AbsencesView data={data} onJustify={handleJustify} />;
      case "cours": return <CoursView data={data} />;
      case "messages": return <SmartChat data={data} onSend={handleSendMessage} authUser={authUser} />;
      case "amis": return <FriendshipView data={data} onUpdate={refreshFriendships} />;
      case "paiements": return <PaiementsView data={data} />;
      default: return <DashboardView data={data} onNavigate={(route) => navigate(`/dashboard/etudiant/${route}`)} />;
    }
  };

  return (
    <div className="dm-shell dm-reset">
      <aside className={`dm-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="dm-sidebar-header"><div className="dm-brand"><div className="dm-brand-icon" style={{ background: "linear-gradient(135deg, #6F9EC5, #216BA5)" }}>E</div><div><div className="dm-brand-text">Étudiant</div><div className="dm-brand-sub">Espace UPM</div></div></div></div>
        <nav className="dm-nav">{navItems.map(item => { const I = Icons[item.i]; return (<Link key={item.s} to={getRoute(item.s)} className={`dm-nav-item ${activePage === item.s ? "active" : ""}`} onClick={() => setSidebarOpen(false)}><I width={18} height={18} className="dm-nav-icon" /><span>{item.l}</span></Link>); })}</nav>
        <div className="dm-sidebar-footer"><button className="dm-user-trigger" onClick={() => setProfileOpen(true)}><div className="dm-avatar" style={{ background: "linear-gradient(135deg, #6F9EC5, #216BA5)" }}>{getInitials(profileName)}</div><div className="dm-user-info"><div className="dm-user-name">{profileName}</div><div className="dm-user-role">{authUser?.email}</div></div></button></div>
      </aside>
      {sidebarOpen && <div className="dm-sidebar-backdrop visible" onClick={() => setSidebarOpen(false)} />}
      <main className="dm-main">
        <header className="dm-header">
          <div className="dm-header-left"><button className="dm-menu-btn" onClick={() => setSidebarOpen(true)}><Icons.menu width={20} height={20} /></button><span className="dm-header-title">Bienvenue, {profileName}</span></div>
          <div className="dm-header-right">
            <div ref={notifRef} style={{ position: "relative" }}>
              <button className="dm-notif-btn" onClick={() => setNotifOpen(v => !v)}><Icons.bell width={20} height={20} />{unreadCount > 0 && <span className="dm-notif-badge">{unreadCount}</span>}</button>
              {notifOpen && (
                <div className="dm-dropdown" style={{ width: "320px" }}>
                  <div className="dm-dropdown-header"><div className="dm-dropdown-name">Notifications</div><div className="dm-dropdown-email">{unreadCount} non lues</div></div>
                  {data.notifications.slice(0, 5).map(n => (<div key={n.id} className="dm-dropdown-item" style={{ borderLeft: n.read ? "none" : "3px solid var(--dm-primary)" }}><div style={{ flex: 1 }}><div style={{ fontWeight: n.read ? 400 : 600 }}>{n.title}</div><div style={{ fontSize: "var(--dm-font-xs)", color: "var(--dm-text-muted)" }}>{n.message}</div></div></div>))}
                </div>
              )}
            </div>
            <div ref={profileRef} style={{ position: "relative" }}>
              <button className="dm-profile-btn" onClick={() => setProfileOpen(v => !v)}><div className="dm-avatar sm" style={{ background: "linear-gradient(135deg, #6F9EC5, #216BA5)" }}>{getInitials(profileName)}</div><Icons.chevronDown width={16} height={16} style={{ color: "var(--dm-text-muted)" }} /></button>
              {profileOpen && (
                <div className="dm-dropdown">
                  <div className="dm-dropdown-header"><div className="dm-dropdown-name">{profileName}</div><div className="dm-dropdown-email">{authUser?.email}</div></div>
                  <Link to="/dashboard/etudiant" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}><Icons.home width={16} height={16} /> Accueil</Link>
                  <Link to="/profile" className="dm-dropdown-item" onClick={() => setProfileOpen(false)}><Icons.user width={16} height={16} /> Mon profil</Link>
                  <div style={{ borderTop: "1px solid var(--dm-border)", marginTop: "8px", paddingTop: "8px" }}><button className="dm-dropdown-item danger" onClick={() => { setProfileOpen(false); onLogout(); }}><Icons.logout width={16} height={16} /> Déconnexion</button></div>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="dm-content">{renderContent()}</div>
      </main>
      {toast.m && <Toast m={toast.m} t={toast.t} onClose={() => setToast({ m: "", t: "success" })} />}
    </div>
  );
}
