import { CheckCircle, Clock, XCircle, Gift } from "lucide-react";
import type { Perfil } from "../../data/mockData";

interface Props { perfil: Perfil }

const STATUS_CONF: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  validado: { label: "Validado", color: "#22c55e", bg: "rgba(34,197,94,0.12)", icon: <CheckCircle size={12} /> },
  aguardando: { label: "Aguardando", color: "#C6A34E", bg: "rgba(198,163,78,0.12)", icon: <Clock size={12} /> },
  nao_confirmado: { label: "Não confirmado", color: "#ef4444", bg: "rgba(239,68,68,0.12)", icon: <XCircle size={12} /> },
};

export default function DoacoesTab({ perfil }: Props) {
  const doacoes = perfil.doacoes || [];
  const validadas = doacoes.filter(d => d.status === "validado");
  const pendentes = doacoes.filter(d => d.status === "aguardando");
  const ultima = validadas[validadas.length - 1];

  if (doacoes.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <Gift size={40} className="mx-auto mb-3 opacity-30" style={{ color: "#C6A34E" }} />
        <p className="text-sm text-muted-foreground">Nenhuma doação registrada</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <div className="text-2xl font-bold" style={{ color: "#C6A34E", fontFamily: "Montserrat, sans-serif" }}>{doacoes.length}</div>
          <div className="text-xs text-muted-foreground mt-1">Total no ano</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <div className="text-sm font-bold text-foreground">{ultima?.mesReferencia || "—"}</div>
          <div className="text-xs text-muted-foreground mt-1">{ultima?.itemDoado || "—"}</div>
          <div className="text-xs text-muted-foreground">Última doação</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <div className="text-2xl font-bold" style={{ color: pendentes.length > 0 ? "#f59e0b" : "#22c55e", fontFamily: "Montserrat, sans-serif" }}>{pendentes.length}</div>
          <div className="text-xs text-muted-foreground mt-1">Pendentes de validação</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {["Mês de referência", "Item doado", "Data do registro", "Status", "Validado por", "Ações"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {doacoes.map(d => {
              const s = STATUS_CONF[d.status];
              return (
                <tr key={d.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{d.mesReferencia}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{d.itemDoado}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{d.dataRegistro}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full w-fit" style={{ background: s.bg, color: s.color }}>
                      {s.icon}{s.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{d.validadoPor || "—"}</td>
                  <td className="px-4 py-3">
                    {d.status === "aguardando" && (
                      <button className="text-xs px-3 py-1 rounded-lg font-medium" style={{ background: "#22c55e22", color: "#22c55e", border: "1px solid #22c55e44" }}>
                        Validar
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Timeline */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: "#C6A34E" }}>Linha do Tempo</h3>
        <div className="relative">
          <div className="absolute left-[18px] top-0 bottom-0 w-px" style={{ background: "hsl(var(--border))" }} />
          <div className="space-y-4">
            {doacoes.map((d, i) => {
              const s = STATUS_CONF[d.status];
              return (
                <div key={d.id} className="flex gap-4 relative">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 z-10" style={{ background: s.bg, border: `1.5px solid ${s.color}44` }}>
                    <Gift size={15} style={{ color: s.color }} />
                  </div>
                  <div className="flex-1 pb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-foreground">{d.mesReferencia}</span>
                      <span className="text-xs text-muted-foreground">{d.dataRegistro}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{d.itemDoado}</p>
                    <span className="text-xs font-medium mt-1 inline-block" style={{ color: s.color }}>{s.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
