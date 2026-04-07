import { useState, useMemo, useRef, useEffect } from "react";
import { Plus, Pencil, CheckCircle, UserX, Gift, Calendar, SlidersHorizontal, X } from "lucide-react";
import type { Perfil, HistoricoItem } from "../../data/mockData";

interface Props { perfil: Perfil }

type TipoKey = "criacao" | "edicao" | "aprovacao" | "suspensao" | "doacao" | "presenca";

const TIPO_CONF: Record<TipoKey, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  criacao:   { label: "Criação",    icon: <Plus size={14} />,         color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  edicao:    { label: "Edição",     icon: <Pencil size={14} />,       color: "#C6A34E", bg: "rgba(198,163,78,0.15)" },
  aprovacao: { label: "Aprovação",  icon: <CheckCircle size={14} />,  color: "#22c55e", bg: "rgba(34,197,94,0.15)" },
  suspensao: { label: "Suspensão",  icon: <UserX size={14} />,        color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
  doacao:    { label: "Doação",     icon: <Gift size={14} />,         color: "#a855f7", bg: "rgba(168,85,247,0.15)" },
  presenca:  { label: "Presença",   icon: <Calendar size={14} />,     color: "#06b6d4", bg: "rgba(6,182,212,0.15)" },
};

const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

function parseDMY(str: string) {
  const [d, m, y] = str.split("/").map(Number);
  return { day: d, month: m, year: y };
}

interface Filters {
  year: number;
  month: number;    // 0 = todos
  tipos: TipoKey[]; // empty = todos
}

const now = new Date();
const DEFAULT_YEAR  = now.getFullYear();
const DEFAULT_MONTH = now.getMonth() + 1;

// ─── Filter Panel ────────────────────────────────────────────────────────────
interface FilterPanelProps {
  open: boolean;
  onClose: () => void;
  years: number[];
  filters: Filters;
  onChange: (f: Filters) => void;
  onReset: () => void;
}

function FilterPanel({ open, onClose, years, filters, onChange, onReset }: FilterPanelProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const toggleTipo = (t: TipoKey) => {
    const next = filters.tipos.includes(t)
      ? filters.tipos.filter(x => x !== t)
      : [...filters.tipos, t];
    onChange({ ...filters, tipos: next });
  };

  const chipStyle = (active: boolean, color?: string) => active
    ? { background: color ? `${color}22` : "#C6A34E22", border: `1px solid ${color ? color + "66" : "#C6A34E66"}`, color: color || "#C6A34E" }
    : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" };

  return (
    <div className="fixed inset-0 z-40" style={{ background: "rgba(0,0,0,0.4)" }}>
      <div
        ref={ref}
        className="absolute right-0 top-0 h-full w-72 flex flex-col border-l border-border"
        style={{ background: "hsl(var(--card))" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} style={{ color: "#C6A34E" }} />
            <span className="text-sm font-bold" style={{ fontFamily: "Montserrat, sans-serif" }}>Filtros</span>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors text-muted-foreground">
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">

          {/* Período */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Período</p>

            {/* Ano */}
            <div className="mb-3">
              <label className="text-xs text-muted-foreground mb-1.5 block">Ano</label>
              <div className="flex flex-wrap gap-1.5">
                {years.map(y => (
                  <button key={y} onClick={() => onChange({ ...filters, year: y })}
                    className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                    style={chipStyle(filters.year === y)}>
                    {y}
                  </button>
                ))}
              </div>
            </div>

            {/* Mês */}
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Mês</label>
              <div className="flex flex-wrap gap-1.5">
                <button onClick={() => onChange({ ...filters, month: 0 })}
                  className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                  style={chipStyle(filters.month === 0)}>
                  Todos
                </button>
                {MESES.map((m, i) => (
                  <button key={m} onClick={() => onChange({ ...filters, month: i + 1 })}
                    className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                    style={chipStyle(filters.month === i + 1)}>
                    {m.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tipo */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Tipo de evento</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => onChange({ ...filters, tipos: [] })}
                className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                style={chipStyle(filters.tipos.length === 0)}>
                Todos
              </button>
              {(Object.entries(TIPO_CONF) as [TipoKey, typeof TIPO_CONF[TipoKey]][]).map(([k, v]) => (
                <button key={k}
                  onClick={() => toggleTipo(k)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                  style={chipStyle(filters.tipos.includes(k), v.color)}>
                  {v.icon}{v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border flex gap-3">
          <button onClick={onReset}
            className="flex-1 py-2 text-sm rounded-lg font-medium border border-border hover:bg-secondary transition-colors text-muted-foreground">
            Limpar
          </button>
          <button onClick={onClose}
            className="flex-1 py-2 text-sm rounded-lg font-semibold"
            style={{ background: "#C6A34E", color: "#0B0D12" }}>
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Chip ────────────────────────────────────────────────────────────────────
function FilterChip({ label, color, onRemove }: { label: string; color?: string; onRemove: () => void }) {
  return (
    <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ background: color ? `${color}22` : "#C6A34E22", color: color || "#C6A34E", border: `1px solid ${color ? color + "44" : "#C6A34E44"}` }}>
      {label}
      <button onClick={onRemove} className="ml-0.5 opacity-60 hover:opacity-100 transition-opacity"><X size={10} /></button>
    </span>
  );
}

// ─── Timeline item ────────────────────────────────────────────────────────────
function TimelineItem({ item, isLast }: { item: HistoricoItem; isLast: boolean }) {
  const conf = TIPO_CONF[item.tipo as TipoKey];
  return (
    <div className="flex gap-4 relative">
      <div className="flex flex-col items-center shrink-0">
        <div className="w-9 h-9 rounded-full flex items-center justify-center z-10"
          style={{ background: conf.bg, border: `1.5px solid ${conf.color}44` }}>
          <span style={{ color: conf.color }}>{conf.icon}</span>
        </div>
        {!isLast && <div className="w-px flex-1 mt-1" style={{ background: "hsl(var(--border))" }} />}
      </div>
      <div className="flex-1 pb-5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-foreground">{item.descricao}</p>
          <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">{item.data} {item.hora}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          por <span className="text-foreground font-medium">{item.operador}</span>
        </p>
        {item.diff && item.diff.map((d, i) => (
          <div key={i} className="mt-1.5 text-xs px-2 py-1 rounded-md flex items-center gap-1.5"
            style={{ background: "rgba(255,255,255,0.03)" }}>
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

// ─── Main ────────────────────────────────────────────────────────────────────
export default function HistoricoTab({ perfil }: Props) {
  const all = perfil.historico || [];

  const years = useMemo(() =>
    [...new Set(all.map(h => parseDMY(h.data).year))].sort((a, b) => b - a),
    [all]);

  const defaultYear = years.includes(DEFAULT_YEAR) ? DEFAULT_YEAR : (years[0] ?? DEFAULT_YEAR);

  const [filters, setFilters] = useState<Filters>({ year: defaultYear, month: 0, tipos: [] });
  const [panelOpen, setPanelOpen] = useState(false);

  const resetFilters = () => setFilters({ year: defaultYear, month: 0, tipos: [] });

  const filtered = useMemo(() => all.filter(h => {
    const { month, year } = parseDMY(h.data);
    if (year !== filters.year)                                      return false;
    if (filters.month !== 0 && month !== filters.month)             return false;
    if (filters.tipos.length > 0 && !filters.tipos.includes(h.tipo as TipoKey)) return false;
    return true;
  }), [all, filters]);

  // Active chips
  const chips: { label: string; color?: string; reset: () => void }[] = [];
  if (filters.month !== 0) chips.push({ label: MESES[filters.month - 1], reset: () => setFilters(f => ({ ...f, month: 0 })) });
  filters.tipos.forEach(t => chips.push({
    label: TIPO_CONF[t].label,
    color: TIPO_CONF[t].color,
    reset: () => setFilters(f => ({ ...f, tipos: f.tipos.filter(x => x !== t) })),
  }));

  const activeCount = (filters.month !== 0 ? 1 : 0) + filters.tipos.length;

  // Period label
  const periodLabel = filters.month !== 0 ? `${MESES[filters.month - 1]}/${filters.year}` : String(filters.year);

  return (
    <>
      <FilterPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        years={years.length ? years : [DEFAULT_YEAR]}
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
      />

      <div className="space-y-4">

        {/* ── Top bar ── */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-card border border-border rounded-lg px-3 py-1.5">
            <Calendar size={13} className="text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">{periodLabel}</span>
          </div>

          {chips.map(c => (
            <FilterChip key={c.label} label={c.label} color={c.color} onRemove={c.reset} />
          ))}

          <div className="flex-1" />

          <button
            onClick={() => setPanelOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all hover:bg-secondary"
            style={activeCount > 0
              ? { borderColor: "#C6A34E66", color: "#C6A34E", background: "#C6A34E11" }
              : { borderColor: "hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}>
            <SlidersHorizontal size={14} />
            Filtros
            {activeCount > 0 && (
              <span className="text-xs font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#C6A34E", color: "#0B0D12" }}>
                {activeCount}
              </span>
            )}
          </button>
        </div>

        {/* ── Timeline ── */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: "#C6A34E" }}>
              Histórico de alterações
            </h3>
            {filtered.length > 0 && (
              <span className="text-xs text-muted-foreground">{filtered.length} registro{filtered.length !== 1 ? "s" : ""}</span>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <SlidersHorizontal size={32} className="mx-auto mb-3 opacity-20" style={{ color: "#C6A34E" }} />
              <p className="text-sm text-muted-foreground">Nenhum registro para os filtros selecionados</p>
              <button onClick={resetFilters} className="mt-2 text-xs underline" style={{ color: "#C6A34E" }}>
                Limpar filtros
              </button>
            </div>
          ) : (
            <div>
              {filtered.map((item, idx) => (
                <TimelineItem key={item.id} item={item} isLast={idx === filtered.length - 1} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
