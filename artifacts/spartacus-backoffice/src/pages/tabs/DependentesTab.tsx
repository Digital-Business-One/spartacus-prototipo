import { ExternalLink, Plus } from "lucide-react";
import type { Perfil } from "../../data/mockData";

interface Props {
  perfil: Perfil;
  onNavigate?: (id: string) => void;
}

const STATUS_CONF: Record<string, { label: string; color: string; bg: string }> = {
  aprovado: { label: "Aprovado", color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
  em_analise: { label: "Em análise", color: "#C6A34E", bg: "rgba(198,163,78,0.12)" },
  pendente: { label: "Pendente", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  bloqueado: { label: "Bloqueado", color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
};

const ANAM_CONF: Record<string, { label: string; color: string }> = {
  aguardando: { label: "Aguardando", color: "#C6A34E" },
  pendente_aprovacao: { label: "Pend. aprovação", color: "#f59e0b" },
  aprovada: { label: "Aprovada", color: "#22c55e" },
  necessita_revisao: { label: "Necessita revisão", color: "#ef4444" },
};

export default function DependentesTab({ perfil, onNavigate }: Props) {
  const dependentes = perfil.dependentes || [];

  if (!perfil.roles.includes("responsavel") && !perfil.roles.includes("apoiador")) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <p className="text-sm text-muted-foreground">Esta aba está disponível apenas para responsáveis</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{dependentes.length} dependente(s) vinculado(s)</p>
        <button className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg font-semibold" style={{ background: "#C6A34E", color: "#0B0D12" }}>
          <Plus size={15} /> Adicionar dependente
        </button>
      </div>

      {dependentes.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <p className="text-sm text-muted-foreground">Nenhum dependente vinculado</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {dependentes.map(dep => {
            const s = STATUS_CONF[dep.status];
            const a = ANAM_CONF[dep.anamneseStatus];
            const initials = dep.nome.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
            return (
              <div key={dep.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                    style={{ background: "linear-gradient(135deg, #2a2d35, #1e2028)", color: "#C6A34E", border: "1.5px solid rgba(198,163,78,0.25)" }}>
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="font-semibold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>{dep.nome}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{dep.idade} anos</p>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ background: s.bg, color: s.color }}>{s.label}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {dep.modalidades.map(m => (
                        <span key={m} className="text-xs px-2 py-0.5 rounded-md font-medium" style={{ background: "rgba(198,163,78,0.1)", color: "#C6A34E" }}>{m}</span>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-3 mt-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Última presença</p>
                        <p className="text-xs font-medium text-foreground mt-0.5">{dep.ultimaPresenca}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Última doação</p>
                        <p className="text-xs font-medium text-foreground mt-0.5">{dep.ultimaDoacao}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Anamnese</p>
                        <p className="text-xs font-medium mt-0.5" style={{ color: a.color }}>{a.label}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => onNavigate?.(dep.id)}
                      className="flex items-center gap-1.5 mt-3 text-xs font-medium hover:opacity-80 transition-opacity"
                      style={{ color: "#C6A34E" }}
                    >
                      Ver perfil completo <ExternalLink size={11} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
