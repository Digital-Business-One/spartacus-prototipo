import { useState } from "react";
import { Copy, CheckCircle, ExternalLink, Pencil, Check, X } from "lucide-react";
import type { Perfil } from "../../data/mockData";

interface Props {
  perfil: Perfil;
  onNavigate?: (id: string) => void;
}

function InfoRow({ label, value, copiable, badge }: { label: string; value: React.ReactNode; copiable?: string; badge?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (copiable) {
      navigator.clipboard.writeText(copiable);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground w-48 shrink-0">{label}</span>
      <div className="flex items-center gap-2 text-sm text-foreground font-medium text-right">
        {badge && <span>{badge}</span>}
        <span>{value}</span>
        {copiable && (
          <button onClick={copy} className="ml-1 opacity-40 hover:opacity-100 transition-opacity">
            {copied ? <CheckCircle size={13} className="text-green-500" /> : <Copy size={13} />}
          </button>
        )}
      </div>
    </div>
  );
}

function EditableRow({ label, value, onSave }: { label: string; value: string; onSave?: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <span className="text-sm text-muted-foreground w-48 shrink-0">{label}</span>
      {editing ? (
        <div className="flex items-center gap-2">
          <input
            autoFocus
            value={val}
            onChange={e => setVal(e.target.value)}
            className="px-2 py-1 text-sm rounded border border-primary bg-card text-foreground focus:outline-none"
          />
          <button onClick={() => { onSave?.(val); setEditing(false); }} className="text-green-500 hover:opacity-80"><Check size={14} /></button>
          <button onClick={() => { setVal(value); setEditing(false); }} className="text-muted-foreground hover:opacity-80"><X size={14} /></button>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-foreground font-medium">
          {val}
          <button onClick={() => setEditing(true)} className="opacity-30 hover:opacity-100 transition-opacity ml-1">
            <Pencil size={12} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function DadosPessoaisTab({ perfil, onNavigate }: Props) {
  return (
    <div className="space-y-4">
      {/* Vínculo card */}
      {perfil.responsavelId && (
        <div className="rounded-xl p-4 border" style={{ background: "rgba(59,130,246,0.06)", borderColor: "rgba(59,130,246,0.2)" }}>
          <div className="flex items-start gap-3">
            <CheckCircle size={18} className="text-blue-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground">Este aluno é dependente de:</p>
              <button
                onClick={() => onNavigate?.(perfil.responsavelId!)}
                className="flex items-center gap-2 mt-2 group"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: "linear-gradient(135deg, #2a2d35, #1e2028)", color: "#C6A34E", border: "1.5px solid rgba(198,163,78,0.25)" }}>
                  MS
                </div>
                <span className="text-sm font-medium text-blue-400 group-hover:underline">{perfil.responsavelNome}</span>
                <ExternalLink size={12} className="text-blue-400 opacity-60" />
              </button>
              <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                <span>Tipo: <b className="text-foreground capitalize">{perfil.tipoVinculo}</b></span>
                <span>Tel: <b className="text-foreground">{perfil.responsavelTelefone}</b></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Identificação */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#C6A34E" }}>Identificação</h3>
        <EditableRow label="Nome completo" value={perfil.nome} />
        <InfoRow
          label="E-mail"
          value={perfil.email}
          badge={perfil.emailVerificado && (
            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>verificado</span>
          )}
        />
        <InfoRow label="CPF" value={perfil.cpf} copiable={perfil.cpf.replace(/\D/g, "")} />
        <InfoRow label="Nascimento" value={`${perfil.dataNascimento} (${perfil.idade} anos)`} />
        <InfoRow label="Sexo" value={perfil.sexo} />
        {perfil.estadoCivil && <InfoRow label="Estado civil" value={perfil.estadoCivil} />}
        <InfoRow label="Faixa etária" value={perfil.faixaEtaria} />
      </div>

      {/* Contato */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#C6A34E" }}>Contato</h3>
        <InfoRow label="Telefone" value={perfil.telefone} />
        <InfoRow
          label="WhatsApp"
          value={
            <a href={`https://wa.me/55${perfil.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="text-green-400 hover:underline flex items-center gap-1">
              {perfil.whatsapp} <ExternalLink size={11} />
            </a>
          }
        />
        {perfil.emailAlternativo && <InfoRow label="E-mail alternativo" value={perfil.emailAlternativo} />}
      </div>

      {/* Cadastro */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "#C6A34E" }}>Cadastro</h3>
        <InfoRow label="Data de criação" value={perfil.dataCriacao} />
        <InfoRow label="Última atualização" value={perfil.dataAtualizacao} />
        <InfoRow label="Forma de cadastro" value={perfil.formaCadastro} />
        {perfil.operadorAprovacao && (
          <InfoRow label="Aprovado por" value={`${perfil.operadorAprovacao} em ${perfil.dataAprovacao}`} />
        )}
        <InfoRow
          label="ID interno"
          value={<span className="text-xs font-mono text-muted-foreground">{perfil.uid}</span>}
          copiable={perfil.uid}
        />
      </div>
    </div>
  );
}
