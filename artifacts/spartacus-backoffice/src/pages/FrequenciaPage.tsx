import { useState, useMemo, useRef, useEffect } from "react";
import {
  CheckCircle2, XCircle, Users, ChevronDown, Check,
  Clock, UserCheck, UserX,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type PresencaStatus = "pendente" | "registrado" | "confirmado";

interface Turma {
  id: string;
  modalidade: string;
  descricao: string;
  dias: string[];
  horarioInicio: string;
  horarioFim: string;
  professor: string;
  vagasTotais: number;
  vagasOcupadas: number;
  cor: string;
  nivel?: string;
}

interface AttendeeDep {
  id: string;
  nome: string;
  iniciais: string;
  idade: number;
  faixaEtaria: string;
  modalidades: string[];
  presenca: PresencaStatus;
}

interface AttendeeUser {
  id: string;
  nome: string;
  iniciais: string;
  email: string;
  idade: number;
  faixaEtaria: string;
  roles: string[];
  modalidades: string[];
  presenca?: PresencaStatus;
  dependentes?: AttendeeDep[];
}

// ── Mock turmas ───────────────────────────────────────────────────────────────
const TURMAS: Turma[] = [
  { id: "t1", modalidade: "Jiu-Jitsu",  descricao: "Adultos",            dias: ["Ter","Qui"],       horarioInicio: "19:00", horarioFim: "20:30", professor: "Istanrley Amaral",  vagasTotais: 18, vagasOcupadas: 14, cor: "#3b82f6", nivel: "Intermediário" },
  { id: "t2", modalidade: "Jiu-Jitsu",  descricao: "Kids",               dias: ["Seg","Qua"],       horarioInicio: "17:30", horarioFim: "18:30", professor: "Carlos Lima",       vagasTotais: 20, vagasOcupadas: 17, cor: "#3b82f6", nivel: "Infantil" },
  { id: "t3", modalidade: "Capoeira",   descricao: "Todas as Idades",    dias: ["Seg","Qua","Sex"], horarioInicio: "20:00", horarioFim: "21:00", professor: "Mestre André",      vagasTotais: 25, vagasOcupadas: 19, cor: "#22c55e" },
  { id: "t4", modalidade: "Muay Thai",  descricao: "Kids e Juvenil",     dias: ["Ter","Qui"],       horarioInicio: "17:00", horarioFim: "18:00", professor: "Prof. Ana Beatriz", vagasTotais: 15, vagasOcupadas: 11, cor: "#f97316" },
  { id: "t5", modalidade: "Muay Thai",  descricao: "Adultos",            dias: ["Ter","Qui"],       horarioInicio: "20:30", horarioFim: "22:00", professor: "Prof. Ana Beatriz", vagasTotais: 20, vagasOcupadas: 8,  cor: "#f97316", nivel: "Avançado" },
  { id: "t6", modalidade: "MMA",        descricao: "Cardio & Isometria", dias: ["Seg","Qua","Sex"], horarioInicio: "06:00", horarioFim: "07:00", professor: "Ed Fernando",       vagasTotais: 22, vagasOcupadas: 13, cor: "#ef4444" },
];

// ── Mock attendees ────────────────────────────────────────────────────────────
const MOCK_ATTENDEES: AttendeeUser[] = [
  {
    id: "u1", nome: "Maria Silva Santos", iniciais: "MS", email: "maria.silva@gmail.com",
    idade: 43, faixaEtaria: "Adulto", roles: ["responsavel"], modalidades: [], presenca: undefined,
    dependentes: [
      { id: "d1", nome: "Pedro Silva Santos", iniciais: "PS", idade: 12, faixaEtaria: "Infantil", modalidades: ["Jiu-Jitsu Kids","Capoeira"], presenca: "registrado" },
      { id: "d2", nome: "Lucas Silva Santos", iniciais: "LS", idade: 9,  faixaEtaria: "Infantil", modalidades: ["Capoeira"],                  presenca: "pendente"  },
    ],
  },
  { id: "u2", nome: "Istanrley A. Amaral",   iniciais: "IA", email: "istanrleya@gmail.com",                    idade: 32, faixaEtaria: "Adulto",  roles: ["aluno","professor"], modalidades: ["Jiu-Jitsu Adultos","Capoeira"],               presenca: "confirmado" },
  { id: "u3", nome: "Ed Fernando Barros",    iniciais: "EF", email: "ed.barros@digitalbusinessone.com",         idade: 45, faixaEtaria: "Adulto",  roles: ["aluno"],             modalidades: ["Capoeira — Todas as Idades","Jiu-Jitsu Adultos"], presenca: "pendente"   },
  { id: "u4", nome: "Ana Beatriz Rodrigues", iniciais: "AB", email: "ana.rodrigues@gmail.com",                  idade: 28, faixaEtaria: "Adulto",  roles: ["aluno"],             modalidades: ["Muay Thai","MMA Cardio"],                     presenca: "registrado" },
  { id: "u5", nome: "Carlos Eduardo Lima",   iniciais: "CL", email: "carlos.lima@email.com",                    idade: 36, faixaEtaria: "Adulto",  roles: ["aluno"],             modalidades: ["Jiu-Jitsu Adultos"],                         presenca: "pendente"   },
  { id: "u6", nome: "Fernanda Souza Martins",iniciais: "FM", email: "fernanda.martins@email.com",               idade: 24, faixaEtaria: "Adulto",  roles: ["aluno"],             modalidades: ["Muay Thai","Capoeira — Todas as Idades"],    presenca: "registrado" },
  { id: "u7", nome: "Roberto Alves Costa",   iniciais: "RA", email: "roberto.costa@outlook.com",                idade: 41, faixaEtaria: "Adulto",  roles: ["aluno"],             modalidades: ["Jiu-Jitsu Adultos","MMA Cardio"],             presenca: "confirmado" },
  {
    id: "u8", nome: "João Paulo Ferreira", iniciais: "JP", email: "joao.ferreira@email.com",
    idade: 17, faixaEtaria: "Juvenil", roles: ["responsavel","aluno"], modalidades: ["Muay Thai Kids e Juvenil"], presenca: "pendente",
    dependentes: [
      { id: "d3", nome: "Sofia Ferreira", iniciais: "SF", idade: 14, faixaEtaria: "Juvenil", modalidades: ["Muay Thai Kids e Juvenil"], presenca: "registrado" },
    ],
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function initPresencas(): Record<string, PresencaStatus> {
  const map: Record<string, PresencaStatus> = {};
  MOCK_ATTENDEES.forEach(u => {
    if (u.presenca !== undefined) map[u.id] = u.presenca;
    u.dependentes?.forEach(d => { map[d.id] = d.presenca; });
  });
  return map;
}

interface ColGroup {
  groupKey: string;
  responsavel: AttendeeUser | null;
  responsavelNome: string;
  deps: AttendeeDep[];
}

function buildColumn(
  colStatus: PresencaStatus,
  presencas: Record<string, PresencaStatus>
): ColGroup[] {
  const groups: ColGroup[] = [];
  for (const user of MOCK_ATTENDEES) {
    const userStatus: PresencaStatus | null =
      user.presenca !== undefined ? (presencas[user.id] ?? user.presenca) : null;
    const userInCol = userStatus === colStatus;
    const depsInCol = user.dependentes?.filter(
      d => (presencas[d.id] ?? d.presenca) === colStatus
    ) ?? [];
    if (!userInCol && depsInCol.length === 0) continue;
    groups.push({
      groupKey: user.id,
      responsavel: userInCol ? user : null,
      responsavelNome: user.nome,
      deps: depsInCol,
    });
  }
  return groups;
}

// ── Avatar ────────────────────────────────────────────────────────────────────
function Av({ initials, size = 32 }: { initials: string; size?: number }) {
  return (
    <div className="flex items-center justify-center rounded-full font-bold shrink-0"
      style={{
        width: size, height: size, fontSize: size * 0.3,
        background: "linear-gradient(135deg, #2a2d35, #1e2028)",
        color: "#C6A34E", border: "1.5px solid rgba(198,163,78,0.25)",
        fontFamily: "Montserrat, sans-serif",
      }}>
      {initials}
    </div>
  );
}

// ── Person card ───────────────────────────────────────────────────────────────
interface PersonCardProps {
  id: string;
  nome: string;
  iniciais: string;
  idade: number;
  faixaEtaria: string;
  roles?: string[];
  isResponsavel?: boolean;      // has dependentes
  isDependente?: boolean;       // is a child
  responsavelNome?: string;     // set when isDependente and resp not in same col
  col: PresencaStatus;
  onRegistrar?: () => void;     // ausente → confirmado
  onConfirmar?: () => void;     // checkin → confirmado
  onRejeitar?: () => void;      // checkin → pendente
}

function PersonCard({
  nome, iniciais, idade, faixaEtaria, roles,
  isResponsavel, isDependente, responsavelNome,
  col,
  onRegistrar, onConfirmar, onRejeitar,
}: PersonCardProps) {
  const isProf = roles?.includes("professor");

  return (
    <div
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}>
      {/* Avatar */}
      <Av initials={iniciais} size={32} />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className="text-sm font-semibold text-foreground truncate leading-tight">{nome}</p>
          {isProf && (
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{ background: "rgba(198,163,78,0.15)", color: "#C6A34E" }}>Prof</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
          <span className="text-[11px] text-muted-foreground">{idade} anos</span>
          <span className="text-muted-foreground opacity-40">·</span>
          <span className="text-[11px] text-muted-foreground">{faixaEtaria}</span>
          {isDependente && responsavelNome && (
            <>
              <span className="text-muted-foreground opacity-40">·</span>
              <span className="text-[10px] text-muted-foreground opacity-60 truncate">
                dep. de {responsavelNome.split(" ")[0]}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      {col === "pendente" && onRegistrar && (
        <button onClick={onRegistrar}
          className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg shrink-0 transition-all hover:scale-105 active:scale-95"
          style={{ background: "#C6A34E", color: "#0B0D12" }}>
          <UserCheck size={12} /> Registrar
        </button>
      )}
      {col === "registrado" && (
        <div className="flex items-center gap-1.5 shrink-0">
          <button onClick={onConfirmar}
            className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: "rgba(34,197,94,0.15)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)" }}>
            <CheckCircle2 size={12} /> Confirmar
          </button>
          <button onClick={onRejeitar}
            className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.25)" }}>
            <XCircle size={12} /> Rejeitar
          </button>
        </div>
      )}
      {col === "confirmado" && (
        <span className="flex items-center gap-1 text-[11px] font-semibold shrink-0"
          style={{ color: "#22c55e" }}>
          <Check size={12} strokeWidth={2.5} />
        </span>
      )}
    </div>
  );
}

// ── Column ────────────────────────────────────────────────────────────────────
const COL_META: Record<PresencaStatus, { label: string; icon: React.ReactNode; color: string; bg: string; border: string }> = {
  pendente:   { label: "Ausente",              icon: <UserX size={14} />,      color: "#94a3b8", bg: "rgba(148,163,184,0.06)", border: "rgba(148,163,184,0.15)" },
  registrado: { label: "Check-in realizado",   icon: <Clock size={14} />,      color: "#C6A34E", bg: "rgba(198,163,78,0.06)",  border: "rgba(198,163,78,0.2)"   },
  confirmado: { label: "Presença confirmada",  icon: <CheckCircle2 size={14}/>, color: "#22c55e", bg: "rgba(34,197,94,0.06)",   border: "rgba(34,197,94,0.2)"    },
};

interface KanbanColProps {
  status: PresencaStatus;
  groups: ColGroup[];
  presencas: Record<string, PresencaStatus>;
  onAction: (id: string, next: PresencaStatus) => void;
}

function KanbanCol({ status, groups, onAction }: KanbanColProps) {
  const meta = COL_META[status];
  const totalCards = groups.reduce(
    (acc, g) => acc + (g.responsavel ? 1 : 0) + g.deps.length, 0
  );

  return (
    <div className="flex flex-col min-w-0 flex-1 rounded-2xl overflow-hidden"
      style={{ border: `1px solid ${meta.border}`, background: meta.bg }}>
      {/* Column header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b"
        style={{ borderColor: meta.border }}>
        <span style={{ color: meta.color }}>{meta.icon}</span>
        <span className="text-xs font-bold uppercase tracking-widest flex-1"
          style={{ color: meta.color }}>{meta.label}</span>
        <span className="text-xs font-bold tabular-nums px-2 py-0.5 rounded-full"
          style={{ background: `${meta.color}20`, color: meta.color }}>
          {totalCards}
        </span>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin"
        style={{ maxHeight: "calc(100vh - 310px)", minHeight: 120 }}>
        {groups.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <span style={{ color: meta.color, opacity: 0.3 }}>{meta.icon}</span>
            <p className="text-xs text-muted-foreground mt-2 opacity-40">Nenhum aluno</p>
          </div>
        )}

        {groups.map(group => (
          <div key={group.groupKey} className="space-y-1">
            {/* Responsible card (if in this column) */}
            {group.responsavel && (
              <PersonCard
                id={group.responsavel.id}
                nome={group.responsavel.nome}
                iniciais={group.responsavel.iniciais}
                idade={group.responsavel.idade}
                faixaEtaria={group.responsavel.faixaEtaria}
                roles={group.responsavel.roles}
                isResponsavel={!!group.responsavel.dependentes?.length}
                isDependente={false}
                col={status}
                onRegistrar={() => onAction(group.responsavel!.id, "confirmado")}
                onConfirmar={() => onAction(group.responsavel!.id, "confirmado")}
                onRejeitar={() => onAction(group.responsavel!.id, "pendente")}
              />
            )}

            {/* Dependent cards */}
            {group.deps.map((dep, i) => (
              <div key={dep.id} className="flex gap-2">
                {/* Hierarchy connector */}
                <div className="flex flex-col items-center shrink-0" style={{ width: 16, paddingLeft: 6 }}>
                  <div className="flex-1 w-px" style={{
                    background: i === group.deps.length - 1
                      ? "linear-gradient(to bottom, rgba(255,255,255,0.1), transparent)"
                      : "rgba(255,255,255,0.1)",
                    minHeight: 8,
                  }} />
                  <div className="w-2 h-px" style={{ background: "rgba(255,255,255,0.1)" }} />
                </div>

                <div className="flex-1 min-w-0">
                  <PersonCard
                    id={dep.id}
                    nome={dep.nome}
                    iniciais={dep.iniciais}
                    idade={dep.idade}
                    faixaEtaria={dep.faixaEtaria}
                    isDependente={true}
                    responsavelNome={!group.responsavel ? group.responsavelNome : undefined}
                    col={status}
                    onRegistrar={() => onAction(dep.id, "confirmado")}
                    onConfirmar={() => onAction(dep.id, "confirmado")}
                    onRejeitar={() => onAction(dep.id, "pendente")}
                  />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function FrequenciaPage() {
  const [selectedTurmaId, setSelectedTurmaId] = useState<string>("t1");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [presencas, setPresencas] = useState<Record<string, PresencaStatus>>(initPresencas);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedTurma = TURMAS.find(t => t.id === selectedTurmaId) ?? TURMAS[0];

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleAction = (id: string, next: PresencaStatus) => {
    setPresencas(p => ({ ...p, [id]: next }));
  };

  const colAusente    = useMemo(() => buildColumn("pendente",   presencas), [presencas]);
  const colCheckin    = useMemo(() => buildColumn("registrado", presencas), [presencas]);
  const colConfirmado = useMemo(() => buildColumn("confirmado", presencas), [presencas]);

  const totalCards = (groups: ColGroup[]) =>
    groups.reduce((acc, g) => acc + (g.responsavel ? 1 : 0) + g.deps.length, 0);

  return (
    <div className="flex flex-col h-full p-8 gap-5 overflow-hidden">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-wide text-foreground"
            style={{ fontFamily: "Montserrat, sans-serif" }}>FREQUÊNCIA</h1>
          <p className="text-sm text-muted-foreground mt-1">Registro e confirmação de presença</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Hoje</p>
          <p className="text-sm font-semibold text-foreground">08 de abril de 2026 · Terça-feira</p>
        </div>
      </div>

      {/* ── Turma selector (compact dropdown) ─────────────────────────────── */}
      <div ref={dropdownRef} className="relative shrink-0">
        <button
          onClick={() => setDropdownOpen(o => !o)}
          className="w-full flex items-center gap-4 px-4 rounded-xl border border-border transition-all"
          style={{
            height: 68,
            background: dropdownOpen
              ? `linear-gradient(135deg, ${selectedTurma.cor}12, rgba(255,255,255,0.03))`
              : "rgba(255,255,255,0.03)",
            borderColor: dropdownOpen ? `${selectedTurma.cor}60` : undefined,
          }}>
          <div className="w-1 self-stretch my-3 rounded-full shrink-0" style={{ background: selectedTurma.cor }} />
          <div className="flex flex-col items-start shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: selectedTurma.cor }}>
              {selectedTurma.modalidade}
            </span>
            <span className="text-sm font-bold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>
              {selectedTurma.descricao}
            </span>
          </div>
          <div className="w-px self-stretch my-4 shrink-0" style={{ background: "rgba(255,255,255,0.08)" }} />
          <div className="flex-1 min-w-0 text-left">
            <p className="text-xs font-semibold text-foreground">
              {selectedTurma.dias.join(" / ")}
              <span className="text-muted-foreground font-normal mx-1">·</span>
              {selectedTurma.horarioInicio}–{selectedTurma.horarioFim}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Prof. {selectedTurma.professor}</p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <p className="text-base font-bold text-foreground tabular-nums" style={{ fontFamily: "Montserrat, sans-serif" }}>
                {selectedTurma.vagasOcupadas}
                <span className="text-xs text-muted-foreground font-normal">/{selectedTurma.vagasTotais}</span>
              </p>
              <p className="text-[10px] text-muted-foreground">matriculados</p>
            </div>
            <div className="w-px h-8 shrink-0" style={{ background: "rgba(255,255,255,0.08)" }} />
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users size={13} />
              <ChevronDown size={14} className={`transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
            </div>
          </div>
        </button>

        {dropdownOpen && (
          <div className="absolute top-full left-0 right-0 mt-1.5 z-30 rounded-2xl border border-border overflow-hidden"
            style={{ background: "#0e1017", boxShadow: "0 16px 48px rgba(0,0,0,0.6)" }}>
            {TURMAS.map((t, i) => {
              const isSelected = t.id === selectedTurmaId;
              const pct = Math.round((t.vagasOcupadas / t.vagasTotais) * 100);
              return (
                <button key={t.id}
                  onClick={() => { setSelectedTurmaId(t.id); setDropdownOpen(false); }}
                  className="w-full flex items-center gap-4 px-4 py-3.5 text-left transition-colors"
                  style={{ background: isSelected ? `${t.cor}12` : undefined, borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : undefined }}
                  onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
                  onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.background = ""; }}>
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: t.cor }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: t.cor }}>{t.modalidade}</span>
                      <span className="text-sm font-semibold text-foreground">{t.descricao}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {t.dias.join(" / ")} · {t.horarioInicio}–{t.horarioFim} · Prof. {t.professor}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="w-20 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct >= 85 ? "#ef4444" : t.cor }} />
                    </div>
                    <span className="text-[11px] tabular-nums text-muted-foreground w-10 text-right">{t.vagasOcupadas}/{t.vagasTotais}</span>
                  </div>
                  {isSelected && <Check size={14} className="shrink-0" style={{ color: "#C6A34E" }} />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Kanban board ───────────────────────────────────────────────────── */}
      <div className="flex gap-4 flex-1 min-h-0">
        <KanbanCol status="pendente"   groups={colAusente}    presencas={presencas} onAction={handleAction} />
        <KanbanCol status="registrado" groups={colCheckin}    presencas={presencas} onAction={handleAction} />
        <KanbanCol status="confirmado" groups={colConfirmado} presencas={presencas} onAction={handleAction} />
      </div>
    </div>
  );
}
