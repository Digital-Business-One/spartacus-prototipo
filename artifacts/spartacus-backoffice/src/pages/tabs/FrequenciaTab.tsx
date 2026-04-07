import { useState, useMemo, useRef, useEffect } from "react";
import { CheckCircle, Clock, XCircle, Check, X, SlidersHorizontal, ChevronDown } from "lucide-react";
import type { Perfil } from "../../data/mockData";

interface Props { perfil: Perfil }

const STATUS_CONF: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  validado:       { label: "Validado",       color: "#22c55e", bg: "rgba(34,197,94,0.12)",   icon: <CheckCircle size={12} /> },
  aguardando:     { label: "Aguardando",     color: "#C6A34E", bg: "rgba(198,163,78,0.12)",  icon: <Clock size={12} /> },
  nao_confirmado: { label: "Não confirmado", color: "#ef4444", bg: "rgba(239,68,68,0.12)",   icon: <XCircle size={12} /> },
};

const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

function parseDMY(str: string) {
  const [d, m, y] = str.split("/").map(Number);
  return { day: d, month: m, year: y };
}

// ----- Filter Panel (slide-over from right) -----
interface FilterPanelProps {
  open: boolean;
  onClose: () => void;
  years: number[];
  modalities: string[];
  turmas: string[];
  filters: Filters;
  onChange: (f: Filters) => void;
  onReset: () => void;
}

interface Filters {
  year: number;
  month: number; // 0 = all
  modality: string; // "" = all
  turma: string;    // "" = all
  status: string;   // "" = all
}

function FilterPanel({ open, onClose, years, modalities, turmas, filters, onChange, onReset }: FilterPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40" style={{ background: "rgba(0,0,0,0.4)" }}>
      <div
        ref={panelRef}
        className="absolute right-0 top-0 h-full w-72 flex flex-col border-l border-border"
        style={{ background: "hsl(var(--card))" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} style={{ color: "#C6A34E" }} />
            <span className="text-sm font-bold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>Filtros</span>
          </div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors text-muted-foreground">
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-6">

          {/* Período */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Período</p>
            <div className="space-y-3">
              {/* Year */}
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">Ano</label>
                <div className="flex flex-wrap gap-1.5">
                  {years.map(y => (
                    <button
                      key={y}
                      onClick={() => onChange({ ...filters, year: y })}
                      className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                      style={filters.year === y
                        ? { background: "#C6A34E22", border: "1px solid #C6A34E66", color: "#C6A34E" }
                        : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </div>

              {/* Month */}
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">Mês</label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => onChange({ ...filters, month: 0 })}
                    className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                    style={filters.month === 0
                      ? { background: "#C6A34E22", border: "1px solid #C6A34E66", color: "#C6A34E" }
                      : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
                  >
                    Todos
                  </button>
                  {MESES.map((m, i) => (
                    <button
                      key={m}
                      onClick={() => onChange({ ...filters, month: i + 1 })}
                      className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                      style={filters.month === i + 1
                        ? { background: "#C6A34E22", border: "1px solid #C6A34E66", color: "#C6A34E" }
                        : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
                    >
                      {m.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Modalidade */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Modalidade</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => onChange({ ...filters, modality: "", turma: "" })}
                className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                style={filters.modality === ""
                  ? { background: "#C6A34E22", border: "1px solid #C6A34E66", color: "#C6A34E" }
                  : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
              >
                Todas
              </button>
              {modalities.map(mod => (
                <button
                  key={mod}
                  onClick={() => onChange({ ...filters, modality: mod, turma: "" })}
                  className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                  style={filters.modality === mod
                    ? { background: "#C6A34E22", border: "1px solid #C6A34E66", color: "#C6A34E" }
                    : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
                >
                  {mod}
                </button>
              ))}
            </div>
          </div>

          {/* Turma */}
          {filters.modality !== "" && turmas.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Turma</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => onChange({ ...filters, turma: "" })}
                  className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                  style={filters.turma === ""
                    ? { background: "#C6A34E22", border: "1px solid #C6A34E66", color: "#C6A34E" }
                    : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
                >
                  Todas
                </button>
                {turmas.map(t => (
                  <button
                    key={t}
                    onClick={() => onChange({ ...filters, turma: t })}
                    className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                    style={filters.turma === t
                      ? { background: "#C6A34E22", border: "1px solid #C6A34E66", color: "#C6A34E" }
                      : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Status */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Status</p>
            <div className="flex flex-wrap gap-1.5">
              {[{ value: "", label: "Todos" }, ...Object.entries(STATUS_CONF).map(([k, v]) => ({ value: k, label: v.label }))].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => onChange({ ...filters, status: opt.value })}
                  className="px-3 py-1.5 text-xs rounded-lg font-medium transition-all"
                  style={filters.status === opt.value
                    ? { background: "#C6A34E22", border: "1px solid #C6A34E66", color: "#C6A34E" }
                    : { background: "transparent", border: "1px solid hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border flex gap-3">
          <button
            onClick={onReset}
            className="flex-1 py-2 text-sm rounded-lg font-medium border border-border hover:bg-secondary transition-colors text-muted-foreground"
          >
            Limpar
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 text-sm rounded-lg font-semibold"
            style={{ background: "#C6A34E", color: "#0B0D12" }}
          >
            Aplicar
          </button>
        </div>
      </div>
    </div>
  );
}

// ----- Active filter chip -----
function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: "#C6A34E22", color: "#C6A34E", border: "1px solid #C6A34E44" }}>
      {label}
      <button onClick={onRemove} className="ml-0.5 opacity-60 hover:opacity-100 transition-opacity"><X size={10} /></button>
    </span>
  );
}

// ----- Calendar day colors -----
const CAL_STATUS_COLOR: Record<string, string> = {
  validado: "#22c55e",
  aguardando: "#C6A34E",
  nao_confirmado: "#ef4444",
};

const now = new Date();
const DEFAULT_YEAR  = now.getFullYear();
const DEFAULT_MONTH = now.getMonth() + 1; // April = 4

// ----- Main component -----
export default function FrequenciaTab({ perfil }: Props) {
  const allFreqs = perfil.frequencias || [];

  // Available options derived from data
  const years       = useMemo(() => [...new Set(allFreqs.map(f => parseDMY(f.data).year))].sort((a,b) => b - a), [allFreqs]);
  const modalities  = useMemo(() => [...new Set(allFreqs.map(f => f.modalidade))], [allFreqs]);

  // Default: current year + current month (if data has it), else first available
  const defaultYear  = years.includes(DEFAULT_YEAR)  ? DEFAULT_YEAR  : (years[0] ?? DEFAULT_YEAR);
  const defaultMonth = DEFAULT_MONTH;

  const [filters, setFilters] = useState<Filters>({
    year: defaultYear,
    month: defaultMonth,
    modality: "",
    turma: "",
    status: "",
  });
  const [panelOpen, setPanelOpen] = useState(false);

  // Turmas filtered by selected modality
  const turmas = useMemo(() =>
    [...new Set(allFreqs.filter(f => filters.modality === "" || f.modalidade === filters.modality).map(f => f.turma))],
    [allFreqs, filters.modality]
  );

  // Apply all filters
  const filtered = useMemo(() => allFreqs.filter(f => {
    const { day, month, year } = parseDMY(f.data);
    if (year !== filters.year)                                              return false;
    if (filters.month !== 0 && month !== filters.month)                     return false;
    if (filters.modality !== "" && f.modalidade !== filters.modality)       return false;
    if (filters.turma    !== "" && f.turma    !== filters.turma)            return false;
    if (filters.status   !== "" && f.status   !== filters.status)           return false;
    return true;
  }), [allFreqs, filters]);

  // KPIs — reactive
  const totalPresencas = filtered.filter(f => f.status === "validado").length;
  const faltas         = filtered.filter(f => f.status === "nao_confirmado").length;
  const taxa           = filtered.length ? Math.round((totalPresencas / filtered.length) * 100) : 0;
  const taxaColor      = taxa >= 80 ? "#22c55e" : taxa >= 50 ? "#f59e0b" : "#ef4444";

  // Active filter chips
  const activeChips: { label: string; reset: () => void }[] = [];
  if (filters.month !== 0)    activeChips.push({ label: MESES[filters.month - 1], reset: () => setFilters(f => ({ ...f, month: 0 })) });
  if (filters.modality !== "") activeChips.push({ label: filters.modality, reset: () => setFilters(f => ({ ...f, modality: "", turma: "" })) });
  if (filters.turma    !== "") activeChips.push({ label: filters.turma,    reset: () => setFilters(f => ({ ...f, turma: "" })) });
  if (filters.status   !== "") activeChips.push({ label: STATUS_CONF[filters.status]?.label, reset: () => setFilters(f => ({ ...f, status: "" })) });

  const resetFilters = () => setFilters({ year: defaultYear, month: defaultMonth, modality: "", turma: "", status: "" });

  // Calendar: days in selected month
  const daysInMonth = new Date(filters.year, filters.month === 0 ? 11 : filters.month, 0).getDate();
  const firstDOW    = new Date(filters.year, filters.month === 0 ? 0 : filters.month - 1, 1).getDay();
  const calEntries  = useMemo(() => {
    const map: Record<number, string> = {};
    filtered.forEach(f => {
      const { day } = parseDMY(f.data);
      if (!map[day] || f.status === "validado") map[day] = f.status;
    });
    return map;
  }, [filtered]);

  const periodLabel = `${filters.month !== 0 ? MESES[filters.month - 1] + "/" : ""}${filters.year}`;

  return (
    <>
      <FilterPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        years={years.length ? years : [DEFAULT_YEAR]}
        modalities={modalities}
        turmas={turmas}
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
      />

      <div className="space-y-4">

        {/* ── Top bar: period label + filter button + active chips ── */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Period quick selectors */}
          <div className="flex items-center gap-1 bg-card border border-border rounded-lg px-1 py-1">
            <ChevronDown size={13} className="text-muted-foreground ml-1" />
            <span className="text-sm font-semibold text-foreground px-1">{periodLabel}</span>
          </div>

          {/* Active chips */}
          {activeChips.map(c => (
            <FilterChip key={c.label} label={c.label} onRemove={c.reset} />
          ))}

          <div className="flex-1" />

          {/* Open filter panel button */}
          <button
            onClick={() => setPanelOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all hover:bg-secondary"
            style={activeChips.length > 0
              ? { borderColor: "#C6A34E66", color: "#C6A34E", background: "#C6A34E11" }
              : { borderColor: "hsl(var(--border))", color: "hsl(var(--muted-foreground))" }}
          >
            <SlidersHorizontal size={14} />
            Filtros
            {activeChips.length > 0 && (
              <span className="text-xs font-bold px-1.5 py-0.5 rounded-full" style={{ background: "#C6A34E", color: "#0B0D12" }}>
                {activeChips.length}
              </span>
            )}
          </button>
        </div>

        {/* ── KPIs (reactive) ── */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Presenças", value: totalPresencas, color: "#22c55e" },
            { label: "Faltas",    value: faltas,         color: faltas > 3 ? "#ef4444" : "#C6A34E" },
            { label: "Frequência", value: `${taxa}%`,   color: taxaColor },
            { label: "Registros",  value: filtered.length, color: "#3b82f6" },
          ].map(k => (
            <div key={k.label} className="bg-card border border-border rounded-xl p-4 text-center">
              <div className="text-2xl font-bold" style={{ color: k.color, fontFamily: "Montserrat, sans-serif" }}>{k.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{k.label}</div>
            </div>
          ))}
        </div>

        {/* ── Table ── */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <SlidersHorizontal size={32} className="mx-auto mb-3 opacity-20" style={{ color: "#C6A34E" }} />
              <p className="text-sm text-muted-foreground">Nenhum registro para o período selecionado</p>
              <button onClick={resetFilters} className="mt-2 text-xs underline" style={{ color: "#C6A34E" }}>Limpar filtros</button>
            </div>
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

        {/* ── Calendar ── */}
        {filters.month !== 0 && (
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#C6A34E" }}>
              Calendário — {MESES[filters.month - 1]} {filters.year}
            </h3>
            <div className="grid grid-cols-7 gap-1 text-center">
              {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(d => (
                <div key={d} className="text-xs text-muted-foreground font-semibold py-1">{d}</div>
              ))}
              {Array.from({ length: firstDOW }).map((_, i) => <div key={`e${i}`} />)}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
                const color = calEntries[d] ? CAL_STATUS_COLOR[calEntries[d]] : undefined;
                const isToday = filters.year === DEFAULT_YEAR && filters.month === DEFAULT_MONTH && d === now.getDate();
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
              ].map(l => (
                <div key={l.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="w-3 h-3 rounded-full" style={{ background: l.color }} />
                  {l.label}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
