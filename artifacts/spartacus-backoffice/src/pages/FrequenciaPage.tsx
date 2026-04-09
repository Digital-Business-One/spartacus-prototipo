import { useState, useMemo } from "react";
import { Search, CheckCircle2, Clock, UserX, Filter, ChevronRight, Check } from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type PresencaStatus = "confirmado" | "registrado" | "pendente";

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
  presenca?: PresencaStatus; // undefined = not an aluno
  dependentes?: AttendeeDep[];
}

// ── Mock data ─────────────────────────────────────────────────────────────────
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
    presenca: undefined, // responsável, não é aluna
    dependentes: [
      {
        id: "d1",
        nome: "Pedro Silva Santos",
        iniciais: "PS",
        idade: 12,
        faixaEtaria: "Infantil",
        modalidades: ["Jiu-Jitsu Kids", "Capoeira"],
        presenca: "registrado",
      },
      {
        id: "d2",
        nome: "Lucas Silva Santos",
        iniciais: "LS",
        idade: 9,
        faixaEtaria: "Infantil",
        modalidades: ["Capoeira"],
        presenca: "pendente",
      },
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
      {
        id: "d3",
        nome: "Sofia Ferreira",
        iniciais: "SF",
        idade: 14,
        faixaEtaria: "Juvenil",
        modalidades: ["Muay Thai Kids e Juvenil"],
        presenca: "registrado",
      },
    ],
  },
];

const ROLE_LABEL: Record<string, string> = {
  aluno: "Aluno",
  professor: "Professor",
  instrutor: "Instrutor",
  responsavel: "Responsável",
  apoiador: "Apoiador",
};

// ── Components ────────────────────────────────────────────────────────────────
function Av({ initials, size = 44 }: { initials: string; size?: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-full font-bold shrink-0"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.28,
        background: "linear-gradient(135deg, #2a2d35, #1e2028)",
        color: "#C6A34E",
        border: "1.5px solid rgba(198,163,78,0.25)",
        fontFamily: "Montserrat, sans-serif",
      }}
    >
      {initials}
    </div>
  );
}

function PresencaBadge({ status }: { status: PresencaStatus }) {
  if (status === "confirmado") {
    return (
      <span className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold"
        style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
        <Check size={11} strokeWidth={2.5} /> Confirmado
      </span>
    );
  }
  return null;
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
  if (status === "confirmado") return <PresencaBadge status="confirmado" />;

  if (status === "registrado") {
    return (
      <button
        onClick={onConfirm}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold border transition-all hover:scale-105 active:scale-95"
        style={{ borderColor: "#22c55e", color: "#22c55e", background: "rgba(34,197,94,0.06)" }}>
        <CheckCircle2 size={13} /> Confirmar
      </button>
    );
  }

  // pendente
  return (
    <button
      onClick={onRegister}
      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-bold transition-all hover:scale-105 active:scale-95"
      style={{ background: "#C6A34E", color: "#0B0D12" }}>
      <Clock size={12} /> Registrar
    </button>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function FrequenciaPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"todos" | "pendentes" | "confirmados">("todos");
  const [presencas, setPresencas] = useState<Record<string, PresencaStatus>>({});

  const getStatus = (id: string, original: PresencaStatus): PresencaStatus =>
    presencas[id] ?? original;

  const confirm = (id: string) => setPresencas(p => ({ ...p, [id]: "confirmado" }));
  const register = (id: string) => setPresencas(p => ({ ...p, [id]: "confirmado" }));

  // KPIs
  const allAlunos: { id: string; original: PresencaStatus }[] = useMemo(() => {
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

  // Filtered list
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return MOCK_ATTENDEES.filter(u => {
      const matchName = u.nome.toLowerCase().includes(q);
      const depMatch = u.dependentes?.some(d => d.nome.toLowerCase().includes(q));
      if (!matchName && !depMatch) return false;
      if (filter === "pendentes") {
        const selfPend = u.presenca !== undefined && getStatus(u.id, u.presenca) !== "confirmado";
        const depPend = u.dependentes?.some(d => getStatus(d.id, d.presenca) !== "confirmado");
        return selfPend || depPend;
      }
      if (filter === "confirmados") {
        const selfConf = u.presenca === undefined || getStatus(u.id, u.presenca!) === "confirmado";
        const depConf = !u.dependentes?.length || u.dependentes.every(d => getStatus(d.id, d.presenca) === "confirmado");
        return selfConf && depConf;
      }
      return true;
    });
  }, [search, filter, presencas]);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between">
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
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total de alunos", value: kpi.total, color: "rgba(255,255,255,0.5)", bg: "rgba(255,255,255,0.04)" },
          { label: "Confirmados", value: kpi.confirmados, color: "#22c55e", bg: "rgba(34,197,94,0.08)" },
          { label: "Aguardando confirmação", value: kpi.aguardando, color: "#C6A34E", bg: "rgba(198,163,78,0.08)" },
          { label: "Não registrados", value: kpi.pendentes, color: "#ef4444", bg: "rgba(239,68,68,0.08)" },
        ].map(k => (
          <div key={k.label} className="rounded-xl p-4 border border-border"
            style={{ background: k.bg }}>
            <p className="text-2xl font-bold" style={{ color: k.color, fontFamily: "Montserrat, sans-serif" }}>{k.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Buscar por nome..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg border border-border bg-card">
          {(["todos", "pendentes", "confirmados"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-3 py-1.5 rounded-md text-xs font-semibold transition-all capitalize"
              style={filter === f
                ? { background: "#C6A34E", color: "#0B0D12" }
                : { color: "rgba(255,255,255,0.45)" }}>
              {f === "todos" ? "Todos" : f === "pendentes" ? "Pendentes" : "Confirmados"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground px-3 py-2 rounded-lg border border-border bg-card">
          <Filter size={13} /> Turmas
          <ChevronRight size={12} className="opacity-50" />
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map(user => {
          const isAluno = user.presenca !== undefined;
          const userStatus = isAluno ? getStatus(user.id, user.presenca!) : undefined;
          const hasDeps = (user.dependentes?.length ?? 0) > 0;
          const isResponsavelOnly = !isAluno && hasDeps;

          return (
            <div key={user.id} className="bg-card border border-border rounded-xl overflow-hidden">
              {/* Main row */}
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

                {/* Action area */}
                <div className="shrink-0 flex items-center gap-2">
                  {isAluno && userStatus !== undefined ? (
                    <PresencaAction
                      status={userStatus}
                      onConfirm={() => confirm(user.id)}
                      onRegister={() => register(user.id)}
                    />
                  ) : isResponsavelOnly ? (
                    <span className="text-xs text-muted-foreground italic px-1">sem registro</span>
                  ) : null}
                </div>
              </div>

              {/* Dependentes */}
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
                            onRegister={() => register(dep.id)}
                          />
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
