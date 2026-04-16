import { useState, useMemo, useRef, useEffect } from "react";
import {
  Search, CheckCircle2, Clock, UserX, Filter,
  ChevronRight, Check, Users, ChevronDown,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type PresencaStatus = "confirmado" | "registrado" | "pendente";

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
  {
    id: "t1",
    modalidade: "Jiu-Jitsu",
    descricao: "Adultos",
    dias: ["Ter", "Qui"],
    horarioInicio: "19:00",
    horarioFim: "20:30",
    professor: "Istanrley Amaral",
    vagasTotais: 18,
    vagasOcupadas: 14,
    cor: "#3b82f6",
    nivel: "Intermediário",
  },
  {
    id: "t2",
    modalidade: "Jiu-Jitsu",
    descricao: "Kids",
    dias: ["Seg", "Qua"],
    horarioInicio: "17:30",
    horarioFim: "18:30",
    professor: "Carlos Lima",
    vagasTotais: 20,
    vagasOcupadas: 17,
    cor: "#3b82f6",
    nivel: "Infantil",
  },
  {
    id: "t3",
    modalidade: "Capoeira",
    descricao: "Todas as Idades",
    dias: ["Seg", "Qua", "Sex"],
    horarioInicio: "20:00",
    horarioFim: "21:00",
    professor: "Mestre André",
    vagasTotais: 25,
    vagasOcupadas: 19,
    cor: "#22c55e",
  },
  {
    id: "t4",
    modalidade: "Muay Thai",
    descricao: "Kids e Juvenil",
    dias: ["Ter", "Qui"],
    horarioInicio: "17:00",
    horarioFim: "18:00",
    professor: "Prof. Ana Beatriz",
    vagasTotais: 15,
    vagasOcupadas: 11,
    cor: "#f97316",
  },
  {
    id: "t5",
    modalidade: "Muay Thai",
    descricao: "Adultos",
    dias: ["Ter", "Qui"],
    horarioInicio: "20:30",
    horarioFim: "22:00",
    professor: "Prof. Ana Beatriz",
    vagasTotais: 20,
    vagasOcupadas: 8,
    cor: "#f97316",
    nivel: "Avançado",
  },
  {
    id: "t6",
    modalidade: "MMA",
    descricao: "Cardio & Isometria",
    dias: ["Seg", "Qua", "Sex"],
    horarioInicio: "06:00",
    horarioFim: "07:00",
    professor: "Ed Fernando",
    vagasTotais: 22,
    vagasOcupadas: 13,
    cor: "#ef4444",
  },
];

// ── Mock attendees ────────────────────────────────────────────────────────────
const MOCK_ATTENDEES: AttendeeUser[] = [
  {
    id: "u1",
    nome: "Maria Silva Santos",
    iniciais: "MS",
    email: "maria.silva@gmail.com",
    idade: 43,
    faixaEtaria: "Adulto",
    roles: ["responsavel"],
    modalidades: [],
    presenca: undefined,
    dependentes: [
      { id: "d1", nome: "Pedro Silva Santos",  iniciais: "PS", idade: 12, faixaEtaria: "Infantil", modalidades: ["Jiu-Jitsu Kids", "Capoeira"], presenca: "registrado" },
      { id: "d2", nome: "Lucas Silva Santos",  iniciais: "LS", idade: 9,  faixaEtaria: "Infantil", modalidades: ["Capoeira"],                   presenca: "pendente"   },
    ],
  },
  {
    id: "u2",
    nome: "Istanrley A. Amaral",
    iniciais: "IA",
    email: "istanrleya@gmail.com",
    idade: 32,
    faixaEtaria: "Adulto",
    roles: ["aluno", "professor"],
    modalidades: ["Jiu-Jitsu Adultos", "Capoeira"],
    presenca: "confirmado",
  },
  {
    id: "u3",
    nome: "Ed Fernando Barros",
    iniciais: "EF",
    email: "ed.barros@digitalbusinessone.com",
    idade: 45,
    faixaEtaria: "Adulto",
    roles: ["aluno"],
    modalidades: ["Capoeira — Todas as Idades", "Jiu-Jitsu Adultos"],
    presenca: "pendente",
  },
  {
    id: "u4",
    nome: "Ana Beatriz Rodrigues",
    iniciais: "AB",
    email: "ana.rodrigues@gmail.com",
    idade: 28,
    faixaEtaria: "Adulto",
    roles: ["aluno"],
    modalidades: ["Muay Thai", "MMA Cardio"],
    presenca: "registrado",
  },
  {
    id: "u5",
    nome: "Carlos Eduardo Lima",
    iniciais: "CL",
    email: "carlos.lima@email.com",
    idade: 36,
    faixaEtaria: "Adulto",
    roles: ["aluno"],
    modalidades: ["Jiu-Jitsu Adultos"],
    presenca: "pendente",
  },
  {
    id: "u6",
    nome: "Fernanda Souza Martins",
    iniciais: "FM",
    email: "fernanda.martins@email.com",
    idade: 24,
    faixaEtaria: "Adulto",
    roles: ["aluno"],
    modalidades: ["Muay Thai", "Capoeira — Todas as Idades"],
    presenca: "registrado",
  },
  {
    id: "u7",
    nome: "Roberto Alves Costa",
    iniciais: "RA",
    email: "roberto.costa@outlook.com",
    idade: 41,
    faixaEtaria: "Adulto",
    roles: ["aluno"],
    modalidades: ["Jiu-Jitsu Adultos", "MMA Cardio"],
    presenca: "confirmado",
  },
  {
    id: "u8",
    nome: "João Paulo Ferreira",
    iniciais: "JP",
    email: "joao.ferreira@email.com",
    idade: 17,
    faixaEtaria: "Juvenil",
    roles: ["responsavel", "aluno"],
    modalidades: ["Muay Thai Kids e Juvenil"],
    presenca: "pendente",
    dependentes: [
      { id: "d3", nome: "Sofia Ferreira", iniciais: "SF", idade: 14, faixaEtaria: "Juvenil", modalidades: ["Muay Thai Kids e Juvenil"], presenca: "registrado" },
    ],
  },
];

const ROLE_LABEL: Record<string, string> = {
  aluno: "Aluno", professor: "Professor",
  instrutor: "Instrutor", responsavel: "Responsável", apoiador: "Apoiador",
};

const MODALIDADES = ["Todas", ...Array.from(new Set(TURMAS.map(t => t.modalidade)))];

// ── Sub-components ────────────────────────────────────────────────────────────
function Av({ initials, size = 44 }: { initials: string; size?: number }) {
  return (
    <div className="flex items-center justify-center rounded-full font-bold shrink-0"
      style={{
        width: size, height: size, fontSize: size * 0.28,
        background: "linear-gradient(135deg, #2a2d35, #1e2028)",
        color: "#C6A34E",
        border: "1.5px solid rgba(198,163,78,0.25)",
        fontFamily: "Montserrat, sans-serif",
      }}>
      {initials}
    </div>
  );
}

function OccupancyBar({ used, total, cor }: { used: number; total: number; cor: string }) {
  const pct = Math.round((used / total) * 100);
  const isHigh = pct >= 85;
  const barColor = isHigh ? "#ef4444" : cor;
  return (
    <div className="flex items-center gap-2 mt-2.5">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: barColor }} />
      </div>
      <span className="text-[10px] font-semibold tabular-nums shrink-0"
        style={{ color: isHigh ? "#ef4444" : "rgba(255,255,255,0.4)" }}>
        {used}/{total}
      </span>
    </div>
  );
}


function PresencaAction({
  status,
  onConfirm,
  onRegister,
}: {
  status: PresencaStatus;
  onConfirm: () => void;
  onRegister: () => void;
}) {
  if (status === "confirmado") {
    return (
      <span className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold"
        style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
        <Check size={11} strokeWidth={2.5} /> Confirmado
      </span>
    );
  }
  if (status === "registrado") {
    return (
      <button onClick={onConfirm}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold border transition-all hover:scale-105 active:scale-95"
        style={{ borderColor: "#22c55e", color: "#22c55e", background: "rgba(34,197,94,0.06)" }}>
        <CheckCircle2 size={13} /> Confirmar
      </button>
    );
  }
  return (
    <button onClick={onRegister}
      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-bold transition-all hover:scale-105 active:scale-95"
      style={{ background: "#C6A34E", color: "#0B0D12" }}>
      <Clock size={12} /> Registrar
    </button>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function FrequenciaPage() {
  const [selectedTurmaId, setSelectedTurmaId] = useState<string>("t1");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"todos" | "pendentes" | "confirmados">("todos");
  const [presencas, setPresencas] = useState<Record<string, PresencaStatus>>({});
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

  const getStatus = (id: string, original: PresencaStatus): PresencaStatus =>
    presencas[id] ?? original;
  const confirm  = (id: string) => setPresencas(p => ({ ...p, [id]: "confirmado" }));
  const register = (id: string) => setPresencas(p => ({ ...p, [id]: "confirmado" }));

  // KPIs
  const allAlunos = useMemo(() => {
    const list: { id: string; original: PresencaStatus }[] = [];
    MOCK_ATTENDEES.forEach(u => {
      if (u.presenca !== undefined) list.push({ id: u.id, original: u.presenca });
      u.dependentes?.forEach(d => list.push({ id: d.id, original: d.presenca }));
    });
    return list;
  }, []);

  const kpi = useMemo(() => {
    let confirmados = 0, aguardando = 0, pendentes = 0;
    allAlunos.forEach(({ id, original }) => {
      const s = getStatus(id, original);
      if (s === "confirmado") confirmados++;
      else if (s === "registrado") aguardando++;
      else pendentes++;
    });
    return { confirmados, aguardando, pendentes, total: allAlunos.length };
  }, [presencas, allAlunos]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return MOCK_ATTENDEES.filter(u => {
      const matchName = u.nome.toLowerCase().includes(q);
      const depMatch  = u.dependentes?.some(d => d.nome.toLowerCase().includes(q));
      if (!matchName && !depMatch) return false;
      if (filter === "pendentes") {
        const selfPend = u.presenca !== undefined && getStatus(u.id, u.presenca) !== "confirmado";
        const depPend  = u.dependentes?.some(d => getStatus(d.id, d.presenca) !== "confirmado");
        return selfPend || depPend;
      }
      if (filter === "confirmados") {
        const selfConf = u.presenca === undefined || getStatus(u.id, u.presenca!) === "confirmado";
        const depConf  = !u.dependentes?.length || u.dependentes.every(d => getStatus(d.id, d.presenca) === "confirmado");
        return selfConf && depConf;
      }
      return true;
    });
  }, [search, filter, presencas]);

  return (
    <div className="p-8">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between mb-7">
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
      <div ref={dropdownRef} className="relative mb-4">
        {/* Trigger */}
        <button
          onClick={() => setDropdownOpen(o => !o)}
          className="w-full flex items-center gap-4 px-4 rounded-xl border border-border transition-all group"
          style={{
            height: 72,
            background: dropdownOpen
              ? `linear-gradient(135deg, ${selectedTurma.cor}12, rgba(255,255,255,0.03))`
              : "rgba(255,255,255,0.03)",
            borderColor: dropdownOpen ? `${selectedTurma.cor}60` : undefined,
          }}>
          {/* Color accent */}
          <div className="w-1 self-stretch my-3 rounded-full flex-shrink-0 transition-all"
            style={{ background: selectedTurma.cor }} />

          {/* Left: modality + name */}
          <div className="flex flex-col items-start min-w-0 flex-shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-widest mb-0.5"
              style={{ color: selectedTurma.cor }}>
              {selectedTurma.modalidade}
            </span>
            <span className="text-sm font-bold text-foreground leading-tight truncate"
              style={{ fontFamily: "Montserrat, sans-serif" }}>
              {selectedTurma.descricao}
            </span>
          </div>

          {/* Separator */}
          <div className="w-px self-stretch my-4 flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.08)" }} />

          {/* Center: schedule + professor */}
          <div className="flex-1 min-w-0 text-left">
            <p className="text-xs font-semibold text-foreground">
              {selectedTurma.dias.join(" / ")}
              <span className="text-muted-foreground font-normal mx-1">·</span>
              {selectedTurma.horarioInicio}–{selectedTurma.horarioFim}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
              Prof. {selectedTurma.professor}
            </p>
          </div>

          {/* Right: occupancy + chevron */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="text-right">
              <p className="text-base font-bold text-foreground tabular-nums"
                style={{ fontFamily: "Montserrat, sans-serif" }}>
                {selectedTurma.vagasOcupadas}
                <span className="text-xs text-muted-foreground font-normal">/{selectedTurma.vagasTotais}</span>
              </p>
              <p className="text-[10px] text-muted-foreground">matriculados</p>
            </div>
            <div className="w-px h-8 flex-shrink-0"
              style={{ background: "rgba(255,255,255,0.08)" }} />
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users size={13} />
              <ChevronDown size={14}
                className={`transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
            </div>
          </div>
        </button>

        {/* Dropdown panel */}
        {dropdownOpen && (
          <div
            className="absolute top-full left-0 right-0 mt-1.5 z-30 rounded-2xl border border-border overflow-hidden"
            style={{ background: "#0e1017", boxShadow: "0 16px 48px rgba(0,0,0,0.6)" }}>
            {TURMAS.map((t, i) => {
              const isSelected = t.id === selectedTurmaId;
              const pct = Math.round((t.vagasOcupadas / t.vagasTotais) * 100);
              return (
                <button
                  key={t.id}
                  onClick={() => { setSelectedTurmaId(t.id); setDropdownOpen(false); }}
                  className="w-full flex items-center gap-4 px-4 py-3.5 text-left transition-colors"
                  style={{
                    background: isSelected ? `${t.cor}12` : undefined,
                    borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : undefined,
                  }}
                  onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
                  onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLElement).style.background = ""; }}>

                  {/* Dot */}
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: t.cor }} />

                  {/* Name + meta */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest"
                        style={{ color: t.cor }}>{t.modalidade}</span>
                      <span className="text-sm font-semibold text-foreground">{t.descricao}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {t.dias.join(" / ")} · {t.horarioInicio}–{t.horarioFim} · Prof. {t.professor}
                    </p>
                  </div>

                  {/* Occupancy mini-bar */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="w-20 h-1 rounded-full overflow-hidden"
                      style={{ background: "rgba(255,255,255,0.08)" }}>
                      <div className="h-full rounded-full"
                        style={{ width: `${pct}%`, background: pct >= 85 ? "#ef4444" : t.cor }} />
                    </div>
                    <span className="text-[11px] tabular-nums text-muted-foreground w-10 text-right">
                      {t.vagasOcupadas}/{t.vagasTotais}
                    </span>
                  </div>

                  {/* Check */}
                  {isSelected && (
                    <Check size={14} className="flex-shrink-0" style={{ color: "#C6A34E" }} />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── KPI strip ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total de alunos",          value: kpi.total,       color: "rgba(255,255,255,0.5)", bg: "rgba(255,255,255,0.04)" },
          { label: "Confirmados",               value: kpi.confirmados, color: "#22c55e",              bg: "rgba(34,197,94,0.08)"   },
          { label: "Aguardando confirmação",    value: kpi.aguardando,  color: "#C6A34E",              bg: "rgba(198,163,78,0.08)"  },
          { label: "Não registrados",           value: kpi.pendentes,   color: "#ef4444",              bg: "rgba(239,68,68,0.08)"   },
        ].map(k => (
          <div key={k.label} className="rounded-xl p-4 border border-border" style={{ background: k.bg }}>
            <p className="text-2xl font-bold" style={{ color: k.color, fontFamily: "Montserrat, sans-serif" }}>{k.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      {/* ── Search + filter ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="search" placeholder="Buscar por nome..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg border border-border bg-card">
          {(["todos", "pendentes", "confirmados"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-md text-xs font-semibold transition-all"
              style={filter === f
                ? { background: "#C6A34E", color: "#0B0D12" }
                : { color: "rgba(255,255,255,0.45)" }}>
              {f === "todos" ? "Todos" : f === "pendentes" ? "Pendentes" : "Confirmados"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground px-3 py-2 rounded-lg border border-border bg-card">
          <Filter size={13} /> Filtros <ChevronRight size={12} className="opacity-50" />
        </div>
      </div>

      {/* ── Attendee list ───────────────────────────────────────────────────── */}
      <div className="space-y-3">
        {filtered.map(user => {
          const isAluno          = user.presenca !== undefined;
          const userStatus       = isAluno ? getStatus(user.id, user.presenca!) : undefined;
          const hasDeps          = (user.dependentes?.length ?? 0) > 0;
          const isResponsavelOnly = !isAluno && hasDeps;

          return (
            <div key={user.id} className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="flex items-center gap-4 p-4">
                <Av initials={user.iniciais} size={isResponsavelOnly ? 40 : 44} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>
                      {user.nome}
                    </span>
                    {isResponsavelOnly && (
                      <span className="text-xs px-2 py-0.5 rounded-md font-medium"
                        style={{ background: "rgba(255,255,255,0.06)", color: "#aaa" }}>
                        Responsável
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{user.email}</div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {!isResponsavelOnly && user.roles.map(r => (
                      <span key={r} className="text-xs px-2 py-0.5 rounded-md font-medium"
                        style={{ background: "rgba(255,255,255,0.06)", color: "#aaa" }}>
                        {ROLE_LABEL[r] ?? r}
                      </span>
                    ))}
                    {user.idade > 0 && (
                      <span className="text-xs text-muted-foreground">
                        · {user.idade} anos · {user.faixaEtaria}
                      </span>
                    )}
                  </div>
                  {!isResponsavelOnly && user.modalidades.length > 0 && (
                    <div className="text-xs text-muted-foreground mt-1.5">
                      {user.modalidades.slice(0, 3).join(" — ")}
                      {user.modalidades.length > 3 && " — ..."}
                    </div>
                  )}
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  {isAluno && userStatus !== undefined ? (
                    <PresencaAction
                      status={userStatus}
                      onConfirm={() => confirm(user.id)}
                      onRegister={() => register(user.id)} />
                  ) : isResponsavelOnly ? (
                    <span className="text-xs text-muted-foreground italic px-1">sem registro</span>
                  ) : null}
                </div>
              </div>

              {hasDeps && (
                <div className="border-t border-border">
                  <div className="px-4 py-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <ChevronRight size={11} />
                    <span className="font-medium uppercase tracking-wide">
                      Dependentes ({user.dependentes!.length})
                    </span>
                  </div>
                  {user.dependentes!.map((dep, i) => {
                    const depStatus = getStatus(dep.id, dep.presenca);
                    return (
                      <div key={dep.id}
                        className={`flex items-center gap-4 px-6 pb-3 ${i < user.dependentes!.length - 1 ? "mb-1" : ""}`}>
                        <Av initials={dep.iniciais} size={36} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-foreground">{dep.nome}</span>
                            <span className="text-xs text-muted-foreground">· {dep.idade} anos · {dep.faixaEtaria}</span>
                          </div>
                          {dep.modalidades.length > 0 && (
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {dep.modalidades.join(" — ")}
                            </div>
                          )}
                        </div>
                        <div className="shrink-0">
                          <PresencaAction
                            status={depStatus}
                            onConfirm={() => confirm(dep.id)}
                            onRegister={() => register(dep.id)} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <UserX size={32} className="mx-auto mb-3 text-muted-foreground opacity-30" />
            <p className="text-sm text-muted-foreground">Nenhum aluno encontrado</p>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-muted-foreground mt-6">
        Exibindo {filtered.length} de {MOCK_ATTENDEES.length} registros
      </div>
    </div>
  );
}
