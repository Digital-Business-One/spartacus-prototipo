import { useState } from "react";
import { CheckCircle, Clock, XCircle, Check, X } from "lucide-react";
import type { Perfil } from "../../data/mockData";

interface Props { perfil: Perfil }

const STATUS_CONF: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  validado: { label: "Validado", color: "#22c55e", bg: "rgba(34,197,94,0.12)", icon: <CheckCircle size={12} /> },
  aguardando: { label: "Aguardando", color: "#C6A34E", bg: "rgba(198,163,78,0.12)", icon: <Clock size={12} /> },
  nao_confirmado: { label: "Não confirmado", color: "#ef4444", bg: "rgba(239,68,68,0.12)", icon: <XCircle size={12} /> },
};

const CAL_COLORS: Record<number, string> = {
  1: "#22c55e", 3: "#22c55e", 5: "#22c55e", 8: "#C6A34E", 10: "#ef4444",
};

export default function FrequenciaTab({ perfil }: Props) {
  const [filter, setFilter] = useState<"todos" | "validado" | "aguardando" | "nao_confirmado">("todos");
  const freqs = perfil.frequencias || [];

  const totalPresencas = freqs.filter(f => f.status === "validado").length;
  const faltas = freqs.filter(f => f.status === "nao_confirmado").length;
  const taxa = freqs.length ? Math.round((totalPresencas / freqs.length) * 100) : 0;
  const taxaColor = taxa >= 80 ? "#22c55e" : taxa >= 50 ? "#f59e0b" : "#ef4444";

  const filtered = filter === "todos" ? freqs : freqs.filter(f => f.status === filter);

  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Presenças no mês", value: totalPresencas, color: "#22c55e" },
          { label: "Faltas no mês", value: faltas, color: faltas > 3 ? "#ef4444" : "#C6A34E" },
          { label: "Taxa de frequência", value: `${taxa}%`, color: taxaColor },
          { label: "Sequência atual", value: "3 dias", color: "#3b82f6" },
        ].map(k => (
          <div key={k.label} className="bg-card border border-border rounded-xl p-4 text-center">
            <div className="text-2xl font-bold" style={{ color: k.color, fontFamily: "Montserrat, sans-serif" }}>{k.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {(["todos", "validado", "aguardando", "nao_confirmado"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${filter === f ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            style={filter === f ? { background: "#C6A34E22", border: "1px solid #C6A34E55", color: "#C6A34E" } : { border: "1px solid transparent" }}
          >
            {f === "todos" ? "Todos" : STATUS_CONF[f].label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">Nenhum registro encontrado</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["Data", "Hora", "Modalidade", "Turma", "Professor", "Status", "Validado por", "Ações"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(f => {
                const s = STATUS_CONF[f.status];
                return (
                  <tr key={f.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                    <td className="px-4 py-3 text-sm text-foreground">{f.data}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{f.hora}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{f.modalidade}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{f.turma}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{f.professor}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full w-fit" style={{ background: s.bg, color: s.color }}>
                        {s.icon}{s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{f.validadoPor || "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-green-500/20 text-green-500 transition-colors" title="Confirmar">
                          <Check size={13} />
                        </button>
                        <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-500/20 text-red-400 transition-colors" title="Marcar ausência">
                          <X size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Calendar */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#C6A34E" }}>Calendário — Abril 2026</h3>
        <div className="grid grid-cols-7 gap-1 text-center">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map(d => (
            <div key={d} className="text-xs text-muted-foreground font-semibold py-1">{d}</div>
          ))}
          {/* Offset for April 2026 starting on Wednesday (3 empty cells) */}
          {[null, null, null].map((_, i) => <div key={`empty-${i}`} />)}
          {days.map(d => {
            const color = CAL_COLORS[d];
            const isToday = d === 7;
            return (
              <div
                key={d}
                className="aspect-square flex items-center justify-center text-xs rounded-lg font-medium"
                style={{
                  background: color ? `${color}20` : "transparent",
                  color: color || (isToday ? "#C6A34E" : "#6b7280"),
                  border: isToday ? "1px solid #C6A34E" : color ? `1px solid ${color}30` : "1px solid transparent",
                }}
              >
                {d}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-4 flex-wrap">
          {[
            { color: "#22c55e", label: "Presente" },
            { color: "#C6A34E", label: "Aguardando" },
            { color: "#ef4444", label: "Ausência" },
            { color: "#6b7280", label: "Sem aula" },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-3 h-3 rounded-full" style={{ background: l.color }} />
              {l.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
