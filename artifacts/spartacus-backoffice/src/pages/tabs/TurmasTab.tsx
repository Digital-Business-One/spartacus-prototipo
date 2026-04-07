import { Users, Clock, MapPin, GraduationCap, Calendar, CheckCircle } from "lucide-react";
import type { Perfil } from "../../data/mockData";

interface Props { perfil: Perfil }

const MODAL_EMOJI: Record<string, string> = {
  "Jiu-Jitsu Kids": "🥋",
  "Jiu-Jitsu": "🥋",
  "Capoeira": "🌀",
  "Muay Thai": "🥊",
  "MMA": "🏟️",
  "Boxe": "🥊",
  "Karatê": "🥋",
};

const MODAL_COLOR: Record<string, { color: string; bg: string; border: string }> = {
  "Jiu-Jitsu Kids": { color: "#60A5FA", bg: "rgba(96,165,250,0.08)", border: "rgba(96,165,250,0.2)" },
  "Jiu-Jitsu":      { color: "#60A5FA", bg: "rgba(96,165,250,0.08)", border: "rgba(96,165,250,0.2)" },
  "Capoeira":       { color: "#4ADE80", bg: "rgba(74,222,128,0.08)", border: "rgba(74,222,128,0.2)" },
  "Muay Thai":      { color: "#F97316", bg: "rgba(249,115,22,0.08)", border: "rgba(249,115,22,0.2)" },
  "MMA":            { color: "#A78BFA", bg: "rgba(167,139,250,0.08)", border: "rgba(167,139,250,0.2)" },
  "Boxe":           { color: "#EF4444", bg: "rgba(239,68,68,0.08)",  border: "rgba(239,68,68,0.2)" },
};

const DAYS_ORDER = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function OccupancyBar({ total, occupied }: { total: number; occupied: number }) {
  const pct = total > 0 ? Math.round((occupied / total) * 100) : 0;
  const color = pct >= 90 ? "#EF4444" : pct >= 70 ? "#F59E0B" : "#22C55E";
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted-foreground">Ocupação</span>
        <span className="font-semibold" style={{ color }}>{occupied}/{total} vagas ({pct}%)</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function TurmasTab({ perfil }: Props) {
  const turmas = perfil.turmas || [];

  if (turmas.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl py-14 text-center">
        <GraduationCap size={36} className="mx-auto mb-3 opacity-20 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Nenhuma turma vinculada a este perfil</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Turmas ativas", value: turmas.filter(t => t.status === "ativo").length, color: "#22C55E" },
          { label: "Modalidades", value: [...new Set(turmas.map(t => t.modalidade))].length, color: "#C6A34E" },
          { label: "Aulas / semana", value: turmas.reduce((acc, t) => acc + t.diasSemana.length, 0), color: "#60A5FA" },
        ].map(k => (
          <div key={k.label} className="bg-card border border-border rounded-xl p-4 text-center">
            <div className="text-2xl font-bold" style={{ color: k.color, fontFamily: "Montserrat, sans-serif" }}>{k.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Turma cards */}
      {turmas.map(turma => {
        const conf = MODAL_COLOR[turma.modalidade] || { color: "#C6A34E", bg: "rgba(198,163,78,0.08)", border: "rgba(198,163,78,0.2)" };
        const emoji = MODAL_EMOJI[turma.modalidade] || "🏃";

        return (
          <div key={turma.id} className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Card header */}
            <div className="flex items-center gap-4 px-5 py-4 border-b border-border"
              style={{ background: conf.bg }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                style={{ background: `${conf.color}22`, border: `1.5px solid ${conf.border}` }}>
                {emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>
                    {turma.nome}
                  </h3>
                  <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{ background: conf.bg, color: conf.color, border: `1px solid ${conf.border}` }}>
                    {turma.modalidade}
                  </span>
                  {turma.status === "ativo" && (
                    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E", border: "1px solid rgba(34,197,94,0.25)" }}>
                      <CheckCircle size={10} /> Ativo
                    </span>
                  )}
                </div>
                {turma.nivel && (
                  <p className="text-xs text-muted-foreground mt-0.5">{turma.nivel}</p>
                )}
              </div>
              {turma.dataMatricula && (
                <div className="text-right shrink-0">
                  <p className="text-xs text-muted-foreground">Matriculado em</p>
                  <p className="text-xs font-semibold text-foreground">{turma.dataMatricula}</p>
                </div>
              )}
            </div>

            {/* Card body */}
            <div className="px-5 py-4 space-y-4">
              {/* Days + time */}
              <div className="flex items-start gap-6 flex-wrap">
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Dias da semana</p>
                  <div className="flex gap-1.5">
                    {DAYS_ORDER.map(d => {
                      const active = turma.diasSemana.includes(d);
                      return (
                        <div key={d}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all"
                          style={active
                            ? { background: conf.color, color: "#0B0D12" }
                            : { background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.06)" }
                          }>
                          {d[0]}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Horário</p>
                  <div className="flex items-center gap-1.5">
                    <Clock size={13} style={{ color: conf.color }} />
                    <span className="text-sm font-semibold text-foreground">{turma.horario}</span>
                  </div>
                </div>

                {turma.local && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Local</p>
                    <div className="flex items-center gap-1.5">
                      <MapPin size={13} style={{ color: conf.color }} />
                      <span className="text-sm text-foreground">{turma.local}</span>
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Professor</p>
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: `${conf.color}22`, color: conf.color }}>
                      {turma.professor.split(" ").pop()?.[0] ?? "P"}
                    </div>
                    <span className="text-sm text-foreground">{turma.professor}</span>
                  </div>
                </div>
              </div>

              {/* Occupancy */}
              {turma.vagasTotais && turma.vagasOcupadas !== undefined && (
                <OccupancyBar total={turma.vagasTotais} occupied={turma.vagasOcupadas} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
