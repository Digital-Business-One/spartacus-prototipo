import { useState } from "react";
import { ArrowLeft, Edit2, CheckCircle, XCircle, ShieldOff, AlertTriangle, Users, Mars, Venus, Baby, User } from "lucide-react";
import { PERFIS, type Perfil, type Graduacao } from "../data/mockData";
import DadosPessoaisTab from "./tabs/DadosPessoaisTab";
import EnderecoTab from "./tabs/EnderecoTab";
import AnamneseTab from "./tabs/AnamneseTab";
import FrequenciaTab from "./tabs/FrequenciaTab";
import DoacoesTab from "./tabs/DoacoesTab";
import DependentesTab from "./tabs/DependentesTab";
import HistoricoTab from "./tabs/HistoricoTab";
import TurmasTab from "./tabs/TurmasTab";

interface Props {
  profileId: string;
  onBack: () => void;
  onNavigate: (id: string) => void;
}

const ROLE_LABEL: Record<string, string> = {
  aluno: "Aluno",
  professor: "Professor",
  instrutor: "Instrutor",
  responsavel: "Responsável",
  apoiador: "Apoiador",
  apoio: "Apoio",
};

const STATUS_CONF: Record<string, { label: string; color: string; bg: string; border: string }> = {
  aprovado: { label: "Aprovado", color: "#22c55e", bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.3)" },
  pendente: { label: "Pendente", color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.3)" },
  em_analise: { label: "Em análise", color: "#C6A34E", bg: "rgba(198,163,78,0.1)", border: "rgba(198,163,78,0.3)" },
  bloqueado: { label: "Bloqueado", color: "#ef4444", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.3)" },
};

const MODAL_COLOR: Record<string, string> = {
  "Jiu-Jitsu Kids": "#60A5FA",
  "Jiu-Jitsu":      "#60A5FA",
  "Capoeira":       "#4ADE80",
  "Muay Thai":      "#F97316",
  "MMA":            "#A78BFA",
  "Boxe":           "#EF4444",
};

// ── Belt ribbon — vertical bookmark-style tab ────────────────────────────────
function BeltRibbon({ g }: { g: Graduacao }) {
  const grau = g.grau ?? 0;
  const isLight = /^#[EeFfDdCc]/.test(g.cor) || ["#F9FAFB","#FFFFFF","#F5F5F5","#E5E7EB","#E5C97E","#FCD34D"].includes(g.cor);
  const stripeCol = isLight ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.75)";
  const label = g.modalidade.replace(" Kids","").slice(0, 3).toUpperCase();

  return (
    <div
      className="relative shrink-0 cursor-default select-none group"
      style={{ width: 18, height: 80 }}
      title={`${g.modalidade} · ${g.tipoLabel} ${g.valor}${grau > 0 ? ` · ${grau}º grau` : ""}`}
    >
      {/* Ribbon body — flat top (flush with card top), pointed bottom */}
      <svg width="18" height="80" viewBox="0 0 18 80" className="absolute inset-0">
        {/* Drop shadow */}
        <filter id={`s-${g.modalidade}`}>
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodOpacity="0.4" />
        </filter>
        {/* Belt body: flat top, chevron-cut bottom */}
        <path d="M0 0 L18 0 L18 72 L9 80 L0 72 Z" fill={g.cor} filter={`url(#s-${g.modalidade})`} />
        {/* Subtle shine overlay */}
        <path d="M0 0 L18 0 L18 40 L0 40 Z" fill="rgba(255,255,255,0.06)" />
        {/* Center fold line */}
        <line x1="0" y1="40" x2="18" y2="40" stroke={stripeCol} strokeWidth="0.7" opacity="0.3" />
        {/* Grau tick marks near the pointed end */}
        {grau > 0 && Array.from({ length: grau }).map((_, i) => (
          <line
            key={i}
            x1="3" y1={62 + i * 4} x2="15" y2={62 + i * 4}
            stroke={stripeCol} strokeWidth="1.5" strokeLinecap="round"
          />
        ))}
      </svg>
      {/* Modality initials — vertical text inside ribbon */}
      <span
        className="absolute font-black tracking-wide"
        style={{
          top: 8,
          left: "50%",
          fontSize: 7,
          color: isLight ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.55)",
          fontFamily: "Montserrat, sans-serif",
          writingMode: "vertical-rl",
          textOrientation: "mixed",
          transform: "translateX(-50%) rotate(180deg)",
          lineHeight: 1,
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {label}
      </span>
    </div>
  );
}

// ── Profile Header ────────────────────────────────────────────────────────────
function ProfileHeader({ perfil, onNavigate }: { perfil: Perfil; onNavigate: (id: string) => void }) {
  const [showConfirm, setShowConfirm] = useState<string | null>(null);
  const initials = perfil.nome.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
  const statusConf = STATUS_CONF[perfil.status];

  const generoIcon = perfil.sexo?.toLowerCase().startsWith("m")
    ? <Mars size={12} />
    : perfil.sexo?.toLowerCase().startsWith("f")
    ? <Venus size={12} />
    : <User size={12} />;

  const faixaIcon = perfil.faixaEtaria === "Infantil" ? <Baby size={12} /> : <User size={12} />;

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden mb-4">
      {/* Top accent stripe from belt colors */}
      {perfil.graduacoes && perfil.graduacoes.length > 0 && (
        <div className="flex h-1">
          {perfil.graduacoes.map(g => (
            <div key={g.modalidade} className="flex-1" style={{ background: g.cor }} />
          ))}
        </div>
      )}

      <div className="flex items-start gap-5 p-6">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold"
            style={{ background: "linear-gradient(135deg, #1e2028, #2a2d35)", color: "#C6A34E", border: "3px solid rgba(198,163,78,0.3)", fontFamily: "Montserrat, sans-serif" }}>
            {initials}
          </div>
        </div>

        {/* Info + ribbons row */}
        <div className="flex flex-1 min-w-0 gap-3 items-start">
          {/* Text block */}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold tracking-wide text-foreground leading-tight" style={{ fontFamily: "Montserrat, sans-serif" }}>
              {perfil.nome.toUpperCase()}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">{perfil.email}</p>

            {/* Roles + status */}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {perfil.roles.map(r => (
                <span key={r} className="text-xs px-2.5 py-1 rounded-full font-semibold"
                  style={{ background: "rgba(255,255,255,0.07)", color: "#aaa", border: "1px solid rgba(255,255,255,0.1)" }}>
                  {ROLE_LABEL[r]}
                </span>
              ))}
              <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold"
                style={{ background: statusConf.bg, color: statusConf.color, border: `1px solid ${statusConf.border}` }}>
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: statusConf.color }} />
                {statusConf.label}
              </span>
            </div>

            {/* Metadata chips */}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: "rgba(255,255,255,0.04)", color: "#d1d5db", border: "1px solid rgba(255,255,255,0.08)" }}>
                <span className="opacity-60">🎂</span> {perfil.idade} anos
              </span>
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: "rgba(255,255,255,0.04)", color: "#d1d5db", border: "1px solid rgba(255,255,255,0.08)" }}>
                {generoIcon} {perfil.sexo}
              </span>
              <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: "rgba(255,255,255,0.04)", color: "#d1d5db", border: "1px solid rgba(255,255,255,0.08)" }}>
                {faixaIcon} {perfil.faixaEtaria}
              </span>
              {perfil.modalidades.map(m => {
                const c = MODAL_COLOR[m] || "#C6A34E";
                return (
                  <span key={m} className="text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: `${c}18`, color: c, border: `1px solid ${c}33` }}>
                    {m}
                  </span>
                );
              })}
            </div>

            {/* Progress bar */}
            <div className="mt-3 max-w-xs">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Completude do cadastro</span>
                <span className="font-semibold" style={{ color: "#C6A34E" }}>{perfil.completudeCadastro}%</span>
              </div>
              <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                <div className="h-full rounded-full" style={{ width: `${perfil.completudeCadastro}%`, background: "linear-gradient(90deg, #C6A34E, #A07C28)" }} />
              </div>
            </div>
          </div>

          {/* Belt ribbons — vertical tabs between text and action buttons */}
          {perfil.graduacoes && perfil.graduacoes.length > 0 && (
            <div className="flex gap-1.5 shrink-0 self-stretch items-start pt-0">
              {perfil.graduacoes.map(g => (
                <BeltRibbon key={g.modalidade} g={g} />
              ))}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 shrink-0">
          <button className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg font-semibold border border-border hover:bg-secondary transition-colors">
            <Edit2 size={14} /> Editar
          </button>
          {perfil.status !== "aprovado" && (
            <button className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg font-semibold"
              style={{ background: "#22c55e22", color: "#22c55e", border: "1px solid #22c55e44" }}>
              <CheckCircle size={14} /> Aprovar
            </button>
          )}
          {perfil.status !== "bloqueado" && (
            <button onClick={() => setShowConfirm("suspender")}
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg font-semibold"
              style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)" }}>
              <ShieldOff size={14} /> Suspender
            </button>
          )}
          {perfil.status !== "bloqueado" && (
            <button onClick={() => setShowConfirm("rejeitar")}
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg font-semibold"
              style={{ background: "rgba(239,68,68,0.05)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.2)" }}>
              <XCircle size={14} /> Rejeitar
            </button>
          )}
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div className="bg-card border border-border rounded-2xl p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(239,68,68,0.1)" }}>
                <AlertTriangle size={18} className="text-red-400" />
              </div>
              <h3 className="font-bold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>
                {showConfirm === "suspender" ? "Suspender conta?" : "Rejeitar conta?"}
              </h3>
            </div>
            <p className="text-sm text-muted-foreground mb-5">
              {showConfirm === "suspender"
                ? `Deseja suspender a conta de ${perfil.nome}? Esta ação pode ser revertida.`
                : `Deseja rejeitar o cadastro de ${perfil.nome}? O usuário será notificado.`}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(null)}
                className="flex-1 py-2 text-sm rounded-lg font-medium border border-border hover:bg-secondary transition-colors">
                Cancelar
              </button>
              <button onClick={() => setShowConfirm(null)}
                className="flex-1 py-2 text-sm rounded-lg font-semibold"
                style={{ background: "#ef4444", color: "white" }}>
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tab definitions ───────────────────────────────────────────────────────────
const TABS = [
  { id: "dados",       label: "Dados Pessoais" },
  { id: "endereco",    label: "Endereço" },
  { id: "turmas",      label: "Turmas" },
  { id: "anamnese",    label: "Anamnese" },
  { id: "frequencia",  label: "Frequência" },
  { id: "doacoes",     label: "Doações" },
  { id: "dependentes", label: "Dependentes" },
  { id: "historico",   label: "Histórico" },
];

// ── Page ─────────────────────────────────────────────────────────────────────
export default function ProfilePage({ profileId, onBack, onNavigate }: Props) {
  const [activeTab, setActiveTab] = useState("dados");
  const perfil = PERFIS.find(p => p.id === profileId);

  if (!perfil) {
    return (
      <div className="p-8">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft size={16} /> Voltar às contas
        </button>
        <p className="text-muted-foreground">Perfil não encontrado</p>
      </div>
    );
  }

  const visibleTabs = TABS.filter(tab => {
    if (tab.id === "dependentes") return perfil.roles.includes("responsavel") || perfil.roles.includes("apoiador");
    if (tab.id === "turmas")      return (perfil.turmas?.length ?? 0) > 0 || perfil.roles.includes("aluno");
    return true;
  });

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Back button */}
      <button onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-5 group">
        <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" /> Voltar às contas
      </button>

      {/* Profile header */}
      <ProfileHeader perfil={perfil} onNavigate={onNavigate} />

      {/* Tabs */}
      <div className="border-b border-border mb-6">
        <div className="flex gap-0 overflow-x-auto scrollbar-thin">
          {visibleTabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-all border-b-2 -mb-px ${
                activeTab === tab.id ? "text-foreground border-b-2" : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
              style={activeTab === tab.id ? { borderColor: "#C6A34E", color: "#C6A34E" } : {}}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div>
        {activeTab === "dados"       && <DadosPessoaisTab perfil={perfil} onNavigate={onNavigate} />}
        {activeTab === "endereco"    && <EnderecoTab perfil={perfil} />}
        {activeTab === "turmas"      && <TurmasTab perfil={perfil} />}
        {activeTab === "anamnese"    && <AnamneseTab perfil={perfil} />}
        {activeTab === "frequencia"  && <FrequenciaTab perfil={perfil} />}
        {activeTab === "doacoes"     && <DoacoesTab perfil={perfil} />}
        {activeTab === "dependentes" && <DependentesTab perfil={perfil} onNavigate={onNavigate} />}
        {activeTab === "historico"   && <HistoricoTab perfil={perfil} />}
      </div>
    </div>
  );
}
