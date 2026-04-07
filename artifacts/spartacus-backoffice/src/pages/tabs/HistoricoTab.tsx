import { Plus, Pencil, CheckCircle, UserX, Gift, Calendar } from "lucide-react";
import type { Perfil, HistoricoItem } from "../../data/mockData";

interface Props { perfil: Perfil }

const TIPO_CONF: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  criacao: { icon: <Plus size={14} />, color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  edicao: { icon: <Pencil size={14} />, color: "#C6A34E", bg: "rgba(198,163,78,0.15)" },
  aprovacao: { icon: <CheckCircle size={14} />, color: "#22c55e", bg: "rgba(34,197,94,0.15)" },
  suspensao: { icon: <UserX size={14} />, color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
  doacao: { icon: <Gift size={14} />, color: "#a855f7", bg: "rgba(168,85,247,0.15)" },
  presenca: { icon: <Calendar size={14} />, color: "#06b6d4", bg: "rgba(6,182,212,0.15)" },
};

function TimelineItem({ item }: { item: HistoricoItem }) {
  const conf = TIPO_CONF[item.tipo];
  return (
    <div className="flex gap-4 relative">
      <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 z-10" style={{ background: conf.bg, border: `1.5px solid ${conf.color}44` }}>
        <span style={{ color: conf.color }}>{conf.icon}</span>
      </div>
      <div className="flex-1 pb-5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-foreground">{item.descricao}</p>
          <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">{item.data} {item.hora}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">por <span className="text-foreground font-medium">{item.operador}</span></p>
        {item.diff && item.diff.map((d, i) => (
          <div key={i} className="mt-1.5 text-xs px-2 py-1 rounded-md flex items-center gap-1.5" style={{ background: "rgba(255,255,255,0.03)" }}>
            <span className="text-muted-foreground">{d.campo}:</span>
            <span className="line-through text-muted-foreground">{d.de}</span>
            <span className="text-foreground">→</span>
            <span className="text-foreground">{d.para}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HistoricoTab({ perfil }: Props) {
  const historico = perfil.historico || [];

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 flex-wrap">
        <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Filtrar por tipo:</span>
        {Object.entries(TIPO_CONF).map(([tipo, conf]) => (
          <button key={tipo} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border border-transparent hover:border-border transition-colors" style={{ color: conf.color }}>
            {conf.icon}
            <span className="capitalize">{tipo}</span>
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: "#C6A34E" }}>Histórico de alterações</h3>
        {historico.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Nenhum registro no histórico</p>
        ) : (
          <div className="relative">
            <div className="absolute left-[18px] top-4 bottom-4 w-px" style={{ background: "hsl(var(--border))" }} />
            <div>
              {historico.map(item => (
                <TimelineItem key={item.id} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
