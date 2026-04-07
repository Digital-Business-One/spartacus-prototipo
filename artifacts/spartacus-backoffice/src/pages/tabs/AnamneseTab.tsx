import { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle, Clock, AlertTriangle, XCircle } from "lucide-react";
import type { Perfil } from "../../data/mockData";

interface Props { perfil: Perfil }

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-secondary/30 transition-colors"
      >
        <span className="text-sm font-semibold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>{title}</span>
        {open ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
      </button>
      {open && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between py-2.5 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground font-medium text-right max-w-[60%]">{value}</span>
    </div>
  );
}

const FREQ_LABELS: Record<string, { label: string; color: string }> = {
  nunca: { label: "Nunca", color: "#22c55e" },
  raramente: { label: "Raramente", color: "#3b82f6" },
  as_vezes: { label: "Às vezes", color: "#f59e0b" },
  frequentemente: { label: "Frequentemente", color: "#ef4444" },
};

const STATUS_CONFIG: Record<string, { icon: React.ReactNode; label: string; color: string; bg: string }> = {
  aguardando: { icon: <Clock size={14} />, label: "Aguardando preenchimento", color: "#C6A34E", bg: "rgba(198,163,78,0.12)" },
  pendente_aprovacao: { icon: <AlertTriangle size={14} />, label: "Pendente de aprovação", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  aprovada: { icon: <CheckCircle size={14} />, label: "Aprovada", color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
  necessita_revisao: { icon: <XCircle size={14} />, label: "Necessita revisão", color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
};

export default function AnamneseTab({ perfil }: Props) {
  const anamnese = perfil.anamnese;

  if (!anamnese) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <Clock size={40} className="mx-auto mb-3 opacity-30" style={{ color: "#C6A34E" }} />
        <p className="text-sm text-muted-foreground">Anamnese ainda não preenchida</p>
      </div>
    );
  }

  const statusConf = STATUS_CONFIG[anamnese.status];

  return (
    <div className="space-y-4">
      {/* Status badge */}
      <div className="flex items-center justify-between p-4 rounded-xl border" style={{ background: statusConf.bg, borderColor: `${statusConf.color}33` }}>
        <div className="flex items-center gap-2" style={{ color: statusConf.color }}>
          {statusConf.icon}
          <span className="text-sm font-semibold">{statusConf.label}</span>
        </div>
        <div className="text-xs text-muted-foreground text-right">
          {anamnese.dataPreenchimento && <div>Preenchida em {anamnese.dataPreenchimento}</div>}
          {anamnese.profissionalAprovacao && <div>Aprovada por {anamnese.profissionalAprovacao} em {anamnese.dataAprovacao}</div>}
        </div>
      </div>

      {/* 3.1 Atividades da Vida Diária (>= 16 anos) */}
      {perfil.idade >= 16 && (
        <Section title="3.1 — Atividades da Vida Diária">
          {anamnese.horasTrabalhoSemanal != null ? (
            <>
              <Row label="Horas de trabalho semanal" value={`${anamnese.horasTrabalhoSemanal}h`} />
              <Row label="Tipo de atividade" value={anamnese.tipoAtividade === "sedentaria" ? "Sedentária" : anamnese.tipoAtividade === "moderada" ? "Moderada" : "Pesada"} />
            </>
          ) : (
            <p className="text-sm text-muted-foreground py-2">Não preenchido</p>
          )}
        </Section>
      )}

      {/* 3.2 Histórico Médico */}
      <Section title="3.2 — Histórico Médico">
        {anamnese.dataUltimoExame && <Row label="Último exame médico" value={anamnese.dataUltimoExame} />}
        <Row label="Histórico familiar cardíaco" value={anamnese.historicoDC ? "Sim" : "Não"} />
        <Row label="Cirurgias prévias" value={anamnese.cirurgias || "Nenhuma"} />
        <Row
          label="Doenças diagnosticadas"
          value={anamnese.doencas.length ? anamnese.doencas.join(", ") : "Nenhuma"}
        />
        <Row label="Medicamentos em uso" value={anamnese.medicamentos || "Nenhum"} />
        <Row label="Alergias" value={anamnese.alergias ? `Sim — ${anamnese.alergiasDesc}` : "Não"} />
        <Row label="Lesões recentes" value={anamnese.lesoes ? `Sim — ${anamnese.lesoesDesc}` : "Não"} />
        <Row label="Restrições para exercício" value={anamnese.restricoes ? `Sim — ${anamnese.restricoesDesc}` : "Não"} />
      </Section>

      {/* 3.3 Sintomas Frequentes */}
      <Section title="3.3 — Sintomas Frequentes">
        <div className="space-y-0">
          {anamnese.sintomas.map(s => {
            const freq = FREQ_LABELS[s.frequencia];
            return (
              <div key={s.nome} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                <span className="text-sm text-muted-foreground">{s.nome}</span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: `${freq.color}15`, color: freq.color }}>
                  {freq.label}
                </span>
              </div>
            );
          })}
        </div>
      </Section>

      {/* 3.4 Comportamento de Saúde */}
      <Section title="3.4 — Comportamento de Saúde">
        {perfil.idade >= 14 && (
          <Row label="Fumante" value={anamnese.fumante === "sim" ? "Sim" : anamnese.fumante === "ex" ? "Ex-fumante" : "Não"} />
        )}
        <Row label="Pratica outras atividades físicas" value={anamnese.praticaOutraAtividade ? "Sim" : "Não"} />
        {anamnese.praticaOutraAtividade && anamnese.frequenciaAtividade && (
          <Row label="Frequência semanal" value={`${anamnese.frequenciaAtividade}x por semana`} />
        )}
        <Row
          label="Consumo de álcool"
          value={anamnese.alcool === "nunca" ? "Nunca" : anamnese.alcool === "ocasional" ? "Ocasional" : "Frequente"}
        />
      </Section>

      {/* 3.5 Objetivos */}
      <Section title="3.5 — Objetivos com a Atividade">
        <div className="flex flex-wrap gap-2 pt-2">
          {anamnese.objetivos.map(o => (
            <span key={o} className="text-xs px-3 py-1.5 rounded-full font-medium" style={{ background: "rgba(198,163,78,0.15)", color: "#C6A34E", border: "1px solid rgba(198,163,78,0.25)" }}>
              {o}
            </span>
          ))}
        </div>
        {anamnese.comentarios && (
          <div className="mt-4 p-3 rounded-lg" style={{ background: "rgba(255,255,255,0.03)" }}>
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Comentários gerais</p>
            <p className="text-sm text-foreground">{anamnese.comentarios}</p>
          </div>
        )}
      </Section>

      {/* Actions if pending */}
      {anamnese.status === "pendente_aprovacao" && (
        <div className="flex gap-3 justify-end pt-2">
          <button className="px-4 py-2 text-sm rounded-lg font-semibold border border-border hover:bg-secondary transition-colors">
            Solicitar revisão
          </button>
          <button className="px-4 py-2 text-sm rounded-lg font-semibold" style={{ background: "#22c55e", color: "#0a1a0e" }}>
            Aprovar anamnese
          </button>
        </div>
      )}
    </div>
  );
}
