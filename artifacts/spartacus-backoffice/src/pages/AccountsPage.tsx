import { useState } from "react";
import { Search, ArrowUpDown, MoreVertical, ChevronDown, ShieldCheck, Link, UserPlus } from "lucide-react";
import { CONTAS_EM_ANALISE, PERFIS } from "../data/mockData";

interface AccountsPageProps {
  onViewProfile: (id: string) => void;
  subPath?: string;
}

const STATUS_LABEL: Record<string, { label: string; color: string; bg: string }> = {
  aprovado: { label: "approved", color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
  aguardando: { label: "Aguardando anamnese", color: "#C6A34E", bg: "rgba(198,163,78,0.12)" },
  em_analise: { label: "Em análise", color: "#C6A34E", bg: "rgba(198,163,78,0.12)" },
  pendente: { label: "Pendente", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  bloqueado: { label: "Bloqueado", color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
};

const ROLE_LABEL: Record<string, string> = {
  aluno: "Aluno",
  professor: "Professor",
  instrutor: "Instrutor",
  responsavel: "Responsável",
  apoiador: "Apoiador",
  apoio: "Apoio",
};

function InitialsAvatar({ initials, size = 44 }: { initials: string; size?: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-full font-bold text-sm shrink-0"
      style={{
        width: size,
        height: size,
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

export default function AccountsPage({ onViewProfile, subPath }: AccountsPageProps) {
  const [activeTab, setActiveTab] = useState<"pendente" | "anamnese">("anamnese");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"nome" | "idade">("nome");

  const title = subPath === "em-analise" ? "EM ANÁLISE" :
    subPath === "alunos" ? "ALUNOS" :
    subPath === "staff" ? "STAFF" :
    subPath === "bloqueados" ? "BLOQUEADOS" :
    subPath === "seguranca" ? "SEGURANÇA" :
    "CONTAS";

  const subtitle = subPath === "em-analise" ? "Contas em processamento" :
    subPath === "alunos" ? "Listagem de alunos" :
    subPath === "staff" ? "Professores, instrutores, assistentes e owners" :
    subPath === "bloqueados" ? "Contas banidas do sistema" :
    subPath === "seguranca" ? "Vínculo de perfis nas contas" :
    "Listagem de contas";

  const data = subPath === "em-analise" ? CONTAS_EM_ANALISE :
    subPath === "alunos" ? PERFIS.filter(p => p.roles.includes("aluno")) :
    subPath === "staff" ? PERFIS.filter(p => p.roles.some(r => ["professor","instrutor"].includes(r))) :
    subPath === "bloqueados" ? PERFIS.filter(p => p.status === "bloqueado") :
    CONTAS_EM_ANALISE;

  if (subPath === "seguranca") {
    return (
      <div className="p-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-wide text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>SEGURANÇA</h1>
          <p className="text-sm text-muted-foreground mt-1">Vínculo de perfis nas contas diversas</p>
        </div>
        {/* Info card */}
        <div className="rounded-xl p-5 mb-6 border" style={{ background: "rgba(198,163,78,0.06)", borderColor: "rgba(198,163,78,0.2)" }}>
          <div className="flex items-start gap-3">
            <ShieldCheck size={20} style={{ color: "#C6A34E" }} className="shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-foreground">Sobre o módulo de Segurança</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Este módulo permite vincular múltiplos perfis a uma mesma conta — por exemplo, um usuário que é ao mesmo tempo aluno e assistente. Os vínculos controlam as permissões de acesso ao aplicativo e ao backoffice.
              </p>
            </div>
          </div>
        </div>
        {/* Mock linked profiles */}
        <div className="bg-card border border-border rounded-xl p-5 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: "#C6A34E" }}>Vínculos ativos</h3>
            <button className="flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg font-semibold" style={{ background: "#C6A34E", color: "#0B0D12" }}>
              <UserPlus size={13} /> Novo vínculo
            </button>
          </div>
          {PERFIS.map(p => (
            <div key={p.id} className="flex items-center gap-4 py-3 border-b border-border last:border-0">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: "linear-gradient(135deg, #2a2d35, #1e2028)", color: "#C6A34E", border: "1.5px solid rgba(198,163,78,0.25)", fontFamily: "Montserrat, sans-serif" }}>
                {p.nome.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{p.nome}</p>
                <p className="text-xs text-muted-foreground">{p.email}</p>
              </div>
              <div className="flex items-center gap-2">
                {p.roles.map(r => (
                  <span key={r} className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "rgba(198,163,78,0.1)", color: "#C6A34E" }}>
                    {ROLE_LABEL[r]}
                  </span>
                ))}
              </div>
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-border hover:bg-secondary transition-colors text-muted-foreground">
                <Link size={12} /> Gerenciar
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-wide text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>{title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </div>

      {/* Tabs */}
      {subPath === "em-analise" && (
        <div className="flex gap-0 mb-5 border-b border-border">
          <button
            onClick={() => setActiveTab("pendente")}
            className={`px-4 pb-3 text-sm font-medium transition-all ${activeTab === "pendente" ? "text-foreground border-b-2 -mb-px" : "text-muted-foreground"}`}
            style={activeTab === "pendente" ? { borderColor: "#C6A34E", color: "#C6A34E" } : {}}
          >
            Pendente
          </button>
          <button
            onClick={() => setActiveTab("anamnese")}
            className={`px-4 pb-3 text-sm font-medium transition-all flex items-center gap-2 ${activeTab === "anamnese" ? "text-foreground border-b-2 -mb-px" : "text-muted-foreground"}`}
            style={activeTab === "anamnese" ? { borderColor: "#C6A34E", color: "#C6A34E" } : {}}
          >
            Anamnese
            <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold" style={{ background: "rgba(198,163,78,0.2)", color: "#C6A34E" }}>2</span>
          </button>
        </div>
      )}

      {/* Search + Sort */}
      <div className="flex items-center justify-between mb-4 gap-4">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Buscar por nome ou e-mail..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground shrink-0">
          <ArrowUpDown size={14} />
          <span className="font-medium">ORDENAR:</span>
          <button
            onClick={() => setSortBy("nome")}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${sortBy === "nome" ? "text-foreground bg-card border border-border" : "hover:text-foreground"}`}
          >
            Nome {sortBy === "nome" && "↑"}
          </button>
          <button
            onClick={() => setSortBy("idade")}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${sortBy === "idade" ? "text-foreground bg-card border border-border" : "hover:text-foreground"}`}
          >
            Idade
          </button>
        </div>
      </div>

      {/* Accounts list */}
      <div className="space-y-3">
        {data.map((conta) => {
          const anamneseLabel = conta.anamneseStatus === "aguardando"
            ? { label: "Aguardando anamnese", color: "#C6A34E", bg: "rgba(198,163,78,0.12)" }
            : conta.status === "aprovado"
            ? STATUS_LABEL.aprovado
            : STATUS_LABEL[conta.status];

          const hasDependents = 'dependentes' in conta && conta.dependentes && conta.dependentes.length > 0;

          return (
            <div
              key={conta.id}
              className="bg-card border border-border rounded-xl overflow-hidden"
            >
              <div className="flex items-center gap-4 p-4">
                <InitialsAvatar initials={conta.iniciais} />
                <div className="flex-1 min-w-0">
                  <button
                    onClick={() => onViewProfile(conta.id)}
                    className="font-semibold text-foreground hover:underline text-left"
                    style={{ fontFamily: "Montserrat, sans-serif" }}
                  >
                    {conta.nome}
                  </button>
                  <div className="text-xs text-muted-foreground mt-0.5">{conta.email}</div>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {conta.roles.map(r => (
                      <span key={r} className="text-xs px-2 py-0.5 rounded-md font-medium" style={{ background: "rgba(255,255,255,0.06)", color: "#aaa" }}>
                        {ROLE_LABEL[r]}
                      </span>
                    ))}
                    {conta.idade && (
                      <span className="text-xs text-muted-foreground">· {conta.idade} anos · {conta.faixaEtaria}</span>
                    )}
                  </div>
                  {conta.modalidades && conta.modalidades.length > 0 && (
                    <div className="text-xs text-muted-foreground mt-1.5">
                      {conta.modalidades.slice(0, 3).join(" — ")}
                      {conta.modalidades.length > 3 && ` — ...`}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {conta.status === "aprovado" ? (
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
                      approved
                    </span>
                  ) : (
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: anamneseLabel.bg, color: anamneseLabel.color }}>
                      {anamneseLabel.label}
                    </span>
                  )}
                  <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors text-muted-foreground">
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>

              {/* Dependentes */}
              {hasDependents && (
                <div className="border-t border-border">
                  <div className="px-4 py-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <ChevronDown size={12} />
                    <span className="font-medium">DEPENDENTES ({(conta as any).dependentes.length})</span>
                  </div>
                  {(conta as any).dependentes.map((dep: any, i: number) => (
                    <div key={i} className="flex items-center gap-4 px-6 pb-3">
                      <InitialsAvatar initials={dep.iniciais} size={36} />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-foreground">{dep.nome}</span>
                        <span className="text-xs text-muted-foreground ml-2">{dep.idade} anos · {dep.faixaEtaria}</span>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: "rgba(198,163,78,0.12)", color: "#C6A34E" }}>
                        Aguardando anamnese
                      </span>
                      <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors text-muted-foreground">
                        <MoreVertical size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-center text-xs text-muted-foreground mt-6">
        Exibindo {data.length} de {data.length} registros
      </div>
    </div>
  );
}
