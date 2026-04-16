import { useState } from "react";
import {
  Building2, GraduationCap, Users, Banknote,
  Pencil, Plus, Trash2, X, Check, ChevronRight,
  Clock, MapPin, User, Calendar, ChevronDown,
} from "lucide-react";
import { PERFIS } from "../data/mockData";

// ── Types ─────────────────────────────────────────────────────────────────────
interface FaixaEtaria {
  id: string;
  nome: string;
  idadeMin: number;
  idadeMax: number | null;
  cor: string;
}

interface Turma {
  id: string;
  nome: string;
  modalidade: string;
  dias: string[];
  inicio: string;
  termino: string;
  professor: string;
  local?: string;
  vagasTotais: number;
  vagasOcupadas: number;
  cor: string;
}

// ── Mock data ─────────────────────────────────────────────────────────────────
const PROJETO = {
  nome: "Spartacus Artes Marciais",
  razaoSocial: "Associação Projeto Spartacus Artes Marciais",
  cnpj: "59.933.142/0001-54",
  endereco: "Rua Rotary Internacional, 270",
  cidadeUf: "Brasnorte / MT",
  cep: "78350-000",
  natureza: "Associação Privada",
  fundacao: "2025-03-06",
};

const MODALIDADE_CORES: Record<string, string> = {
  "Jiu-Jitsu": "#3b82f6",
  "Capoeira":  "#22c55e",
  "Muay Thai": "#f97316",
  "MMA":       "#ef4444",
};

const MODALIDADES = Object.keys(MODALIDADE_CORES);

const INIT_FAIXAS: FaixaEtaria[] = [
  { id: "f1", nome: "Kids",          idadeMin: 0,  idadeMax: 10, cor: "#3b82f6" },
  { id: "f2", nome: "Infanto-Juvnil",idadeMin: 11, idadeMax: 17, cor: "#22c55e" },
  { id: "f3", nome: "Adulto",         idadeMin: 18, idadeMax: null, cor: "#C6A34E" },
];

const INIT_TURMAS: Turma[] = [
  { id: "t1", nome: "Capoeira — Todas as Idades",        modalidade: "Capoeira",  dias: ["Seg","Qua","Sex"], inicio: "17:30", termino: "18:30", professor: "Mestre André",   local: "Tatame Principal", vagasTotais: 25, vagasOcupadas: 19, cor: "#22c55e" },
  { id: "t2", nome: "Jiu-Jitsu Adultos",                  modalidade: "Jiu-Jitsu", dias: ["Qui"],            inicio: "19:30", termino: "20:30", professor: "Istanrley Amaral", local: "Tatame 2",        vagasTotais: 18, vagasOcupadas: 14, cor: "#3b82f6" },
  { id: "t3", nome: "Jiu-Jitsu Juvenil e Kids — Matutino",modalidade: "Jiu-Jitsu", dias: ["Ter","Qui"],      inicio: "09:00", termino: "10:00", professor: "Carlos Lima",     local: "Tatame Principal", vagasTotais: 20, vagasOcupadas: 12, cor: "#3b82f6" },
  { id: "t4", nome: "Jiu-Jitsu Juvenil e Kids — Vespertino",modalidade: "Jiu-Jitsu",dias: ["Ter","Qui"],     inicio: "16:00", termino: "17:00", professor: "Carlos Lima",     local: "Tatame Principal", vagasTotais: 20, vagasOcupadas: 17, cor: "#3b82f6" },
  { id: "t5", nome: "MMA — Cardio e Isometria",            modalidade: "MMA",       dias: ["Sex"],            inicio: "19:00", termino: "20:30", professor: "Ed Fernando",    local: "Tatame 2",        vagasTotais: 22, vagasOcupadas: 8,  cor: "#ef4444" },
  { id: "t6", nome: "Muay Thai Kids e Juvenil",            modalidade: "Muay Thai", dias: ["Seg","Qua"],     inicio: "16:00", termino: "17:00", professor: "Prof. Ana Beatriz",local: "Ring",            vagasTotais: 15, vagasOcupadas: 11, cor: "#f97316" },
];

const DIAS_SEMANA = ["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];

type Tab = "cadastro" | "faixas" | "turmas" | "doacoes";

// ── Wizard state ──────────────────────────────────────────────────────────────
interface WizardData {
  nome: string;
  modalidade: string;
  dias: string[];
  inicio: string;
  termino: string;
  professor: string;
  local: string;
  vagasTotais: string;
}

const EMPTY_WIZARD: WizardData = {
  nome: "", modalidade: "Jiu-Jitsu", dias: [], inicio: "", termino: "",
  professor: "", local: "", vagasTotais: "20",
};

// ── Components ────────────────────────────────────────────────────────────────
function InfoCard({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-xl p-4 border border-border" style={{ background: "rgba(255,255,255,0.02)" }}>
      {icon && <div className="mb-2" style={{ color: "#C6A34E" }}>{icon}</div>}
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{label}</p>
      <p className="text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

function OccBar({ used, total, cor }: { used: number; total: number; cor: string }) {
  const pct = Math.round((used / total) * 100);
  const isHigh = pct >= 85;
  return (
    <div className="flex items-center gap-2 mt-2">
      <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: isHigh ? "#ef4444" : cor }} />
      </div>
      <span className="text-[10px] font-semibold tabular-nums shrink-0"
        style={{ color: isHigh ? "#ef4444" : "rgba(255,255,255,0.35)" }}>
        {used}/{total}
      </span>
    </div>
  );
}

// ── Tab: Cadastro ─────────────────────────────────────────────────────────────
function CadastroTab() {
  const [editing, setEditing] = useState(false);
  const [data, setData] = useState(PROJETO);

  const fields: { label: string; key: keyof typeof PROJETO; icon: React.ReactNode }[] = [
    { label: "Nome",             key: "nome",       icon: <Building2 size={14} /> },
    { label: "Razão Social",     key: "razaoSocial",icon: <Building2 size={14} /> },
    { label: "CNPJ",             key: "cnpj",       icon: <Building2 size={14} /> },
    { label: "Natureza Jurídica",key: "natureza",   icon: <Building2 size={14} /> },
    { label: "Endereço",         key: "endereco",   icon: <MapPin size={14} /> },
    { label: "Cidade / UF",      key: "cidadeUf",   icon: <MapPin size={14} /> },
    { label: "CEP",              key: "cep",        icon: <MapPin size={14} /> },
    { label: "Fundação",         key: "fundacao",   icon: <Calendar size={14} /> },
  ];

  return (
    <div>
      {/* Project identity card */}
      <div className="flex items-center gap-5 mb-8 p-5 rounded-2xl border border-border"
        style={{ background: "rgba(198,163,78,0.04)" }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black shrink-0"
          style={{ background: "linear-gradient(135deg,#C6A34E,#a07a2e)", color: "#0B0D12", fontFamily: "Montserrat,sans-serif" }}>
          S
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xl font-bold text-foreground" style={{ fontFamily: "Montserrat,sans-serif" }}>
            {data.nome}
          </p>
          <p className="text-sm text-muted-foreground mt-0.5">{data.razaoSocial}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={{ background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
              Ativo
            </span>
            <span className="text-xs text-muted-foreground">{data.natureza}</span>
            <span className="text-xs text-muted-foreground">· Fundado em {data.fundacao}</span>
          </div>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all"
          style={editing
            ? { background: "#C6A34E", color: "#0B0D12", border: "1px solid #C6A34E" }
            : { border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.6)" }}>
          {editing ? <><Check size={14} /> Salvar</> : <><Pencil size={14} /> Editar</>}
        </button>
      </div>

      {/* Fields grid */}
      <div className="grid grid-cols-2 gap-3">
        {fields.map(f => (
          <div key={f.key} className="rounded-xl p-4 border border-border transition-all"
            style={{ background: editing ? "rgba(198,163,78,0.04)" : "rgba(255,255,255,0.02)", borderColor: editing ? "rgba(198,163,78,0.2)" : undefined }}>
            <div className="flex items-center gap-1.5 mb-1.5">
              <span style={{ color: "#C6A34E" }}>{f.icon}</span>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{f.label}</p>
            </div>
            {editing ? (
              <input
                value={data[f.key]}
                onChange={e => setData(d => ({ ...d, [f.key]: e.target.value }))}
                className="w-full bg-transparent text-sm font-semibold text-foreground focus:outline-none border-b pb-0.5 transition-colors"
                style={{ borderColor: "rgba(198,163,78,0.4)" }}
              />
            ) : (
              <p className="text-sm font-semibold text-foreground">{data[f.key]}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Tab: Faixas Etárias ───────────────────────────────────────────────────────
function FaixasTab() {
  const [faixas, setFaixas] = useState<FaixaEtaria[]>(INIT_FAIXAS);
  const [adding, setAdding] = useState(false);
  const [nova, setNova] = useState({ nome: "", idadeMin: "", idadeMax: "", cor: "#C6A34E" });

  const remove = (id: string) => setFaixas(f => f.filter(x => x.id !== id));
  const addFaixa = () => {
    if (!nova.nome) return;
    setFaixas(f => [...f, {
      id: `f${Date.now()}`,
      nome: nova.nome,
      idadeMin: parseInt(nova.idadeMin) || 0,
      idadeMax: nova.idadeMax ? parseInt(nova.idadeMax) : null,
      cor: nova.cor,
    }]);
    setNova({ nome: "", idadeMin: "", idadeMax: "", cor: "#C6A34E" });
    setAdding(false);
  };

  const CORES = ["#3b82f6","#22c55e","#f97316","#C6A34E","#a78bfa","#ef4444","#06b6d4"];

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-6 max-w-xl">
        Defina as faixas etárias do projeto. Elas são usadas para classificar alunos automaticamente com base na data de nascimento.
      </p>

      <div className="space-y-2 mb-4">
        {faixas.map((f, i) => (
          <div key={f.id}
            className="flex items-center gap-4 p-4 rounded-2xl border border-border group transition-all hover:border-border/60"
            style={{ background: "rgba(255,255,255,0.02)" }}>

            {/* Color dot + nome */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-3 h-3 rounded-full shrink-0" style={{ background: f.cor }} />
              <span className="font-semibold text-foreground text-sm">{f.nome}</span>
              {i === 0 && <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold text-muted-foreground" style={{ background: "rgba(255,255,255,0.05)" }}>Padrão</span>}
            </div>

            {/* Age range display */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold tabular-nums"
                style={{ background: `${f.cor}15`, color: f.cor, border: `1px solid ${f.cor}30` }}>
                {f.idadeMin}
                <span className="opacity-50 font-normal text-xs">–</span>
                {f.idadeMax !== null ? f.idadeMax : "∞"}
                <span className="text-xs font-normal ml-1 opacity-60">anos</span>
              </div>
            </div>

            {/* Remove */}
            <button onClick={() => remove(f.id)}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
              style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>

      {/* Add new faixa */}
      {adding ? (
        <div className="p-4 rounded-2xl border border-border" style={{ background: "rgba(198,163,78,0.04)", borderColor: "rgba(198,163,78,0.25)" }}>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Nova faixa etária</p>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Nome</label>
              <input
                placeholder="Ex: Júnior"
                value={nova.nome}
                onChange={e => setNova(n => ({ ...n, nome: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground focus:outline-none focus:ring-1"
                style={{ focusRingColor: "#C6A34E" }}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Idade mín.</label>
              <input
                type="number" placeholder="0"
                value={nova.idadeMin}
                onChange={e => setNova(n => ({ ...n, idadeMin: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Idade máx. <span className="normal-case font-normal">(vazio = sem limite)</span></label>
              <input
                type="number" placeholder="∞"
                value={nova.idadeMax}
                onChange={e => setNova(n => ({ ...n, idadeMax: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 mb-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Cor</p>
            {CORES.map(c => (
              <button key={c} onClick={() => setNova(n => ({ ...n, cor: c }))}
                className="w-6 h-6 rounded-full transition-all"
                style={{ background: c, outline: nova.cor === c ? `2px solid ${c}` : "none", outlineOffset: 2 }} />
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setAdding(false)}
              className="px-4 py-2 rounded-lg text-sm font-semibold border border-border text-muted-foreground hover:bg-secondary/50 transition-colors">
              Cancelar
            </button>
            <button onClick={addFaixa}
              className="px-4 py-2 rounded-lg text-sm font-bold transition-colors"
              style={{ background: "#C6A34E", color: "#0B0D12" }}>
              Adicionar
            </button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAdding(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-dashed text-sm font-semibold transition-all hover:bg-card"
          style={{ borderColor: "rgba(198,163,78,0.3)", color: "#C6A34E" }}>
          <Plus size={16} /> Adicionar faixa
        </button>
      )}
    </div>
  );
}

// ── Tab: Turmas ───────────────────────────────────────────────────────────────
type WizardStep = "identificacao" | "agenda" | "detalhes" | "confirmacao";
const WIZARD_STEPS: WizardStep[] = ["identificacao", "agenda", "detalhes", "confirmacao"];
const STEP_LABELS = ["Identificação", "Agenda", "Detalhes", "Confirmação"];

function TurmasTab() {
  const [turmas, setTurmas] = useState<Turma[]>(INIT_TURMAS);
  const [showWizard, setShowWizard] = useState(false);
  const [wizStep, setWizStep] = useState<WizardStep>("identificacao");
  const [wiz, setWiz] = useState<WizardData>(EMPTY_WIZARD);
  const [filterMod, setFilterMod] = useState("Todas");

  const stepIdx = WIZARD_STEPS.indexOf(wizStep);

  const openWizard = () => { setWiz(EMPTY_WIZARD); setWizStep("identificacao"); setShowWizard(true); };
  const closeWizard = () => setShowWizard(false);

  const canNext = () => {
    if (wizStep === "identificacao") return wiz.nome.trim().length > 0;
    if (wizStep === "agenda") return wiz.dias.length > 0 && wiz.inicio && wiz.termino;
    return true;
  };

  const next = () => {
    const idx = WIZARD_STEPS.indexOf(wizStep);
    if (idx < WIZARD_STEPS.length - 1) setWizStep(WIZARD_STEPS[idx + 1]);
  };
  const back = () => {
    const idx = WIZARD_STEPS.indexOf(wizStep);
    if (idx > 0) setWizStep(WIZARD_STEPS[idx - 1]);
  };

  const criar = () => {
    const cor = MODALIDADE_CORES[wiz.modalidade] ?? "#C6A34E";
    setTurmas(t => [...t, {
      id: `t${Date.now()}`,
      nome: wiz.nome,
      modalidade: wiz.modalidade,
      dias: wiz.dias,
      inicio: wiz.inicio,
      termino: wiz.termino,
      professor: wiz.professor,
      local: wiz.local,
      vagasTotais: parseInt(wiz.vagasTotais) || 20,
      vagasOcupadas: 0,
      cor,
    }]);
    closeWizard();
  };

  const toggleDia = (d: string) =>
    setWiz(w => ({ ...w, dias: w.dias.includes(d) ? w.dias.filter(x => x !== d) : [...w.dias, d] }));

  const filtered = filterMod === "Todas" ? turmas : turmas.filter(t => t.modalidade === filterMod);

  return (
    <div>
      {/* Filter + add */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-1.5">
          {["Todas", ...MODALIDADES].map(m => {
            const cor = MODALIDADE_CORES[m];
            const active = filterMod === m;
            return (
              <button key={m} onClick={() => setFilterMod(m)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                style={active
                  ? { background: cor ? `${cor}20` : "rgba(198,163,78,0.15)", color: cor ?? "#C6A34E", border: `1px solid ${cor ?? "#C6A34E"}50` }
                  : { background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.07)" }}>
                {m}
              </button>
            );
          })}
        </div>
        <button onClick={openWizard}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all"
          style={{ background: "#C6A34E", color: "#0B0D12" }}>
          <Plus size={15} /> Nova turma
        </button>
      </div>

      {/* Turma cards grid */}
      <div className="grid grid-cols-3 gap-3">
        {filtered.map(t => {
          const pct = Math.round((t.vagasOcupadas / t.vagasTotais) * 100);
          const isHigh = pct >= 85;
          return (
            <div key={t.id}
              className="relative rounded-2xl p-4 border border-border group transition-all hover:-translate-y-0.5"
              style={{ background: `linear-gradient(145deg, ${t.cor}10, rgba(255,255,255,0.01))` }}>

              {/* Actions on hover */}
              <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                <button className="w-7 h-7 rounded-lg flex items-center justify-center border border-border hover:bg-card transition-colors"
                  style={{ background: "rgba(11,13,18,0.8)" }}>
                  <Pencil size={12} className="text-muted-foreground" />
                </button>
                <button onClick={() => setTurmas(prev => prev.filter(x => x.id !== t.id))}
                  className="w-7 h-7 rounded-lg flex items-center justify-center border border-border hover:bg-card transition-colors"
                  style={{ background: "rgba(11,13,18,0.8)" }}>
                  <Trash2 size={12} style={{ color: "#ef4444" }} />
                </button>
              </div>

              {/* Modality */}
              <div className="flex items-center gap-1.5 mb-3">
                <div className="w-2 h-2 rounded-full" style={{ background: t.cor }} />
                <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: t.cor }}>
                  {t.modalidade}
                </span>
              </div>

              {/* Name */}
              <p className="text-sm font-bold text-foreground leading-snug mb-3" style={{ fontFamily: "Montserrat,sans-serif" }}>
                {t.nome}
              </p>

              {/* Days + time */}
              <div className="flex items-center gap-1 flex-wrap mb-1">
                {t.dias.map(d => (
                  <span key={d} className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md"
                    style={{ background: `${t.cor}18`, color: t.cor }}>
                    {d}
                  </span>
                ))}
                <span className="text-xs text-muted-foreground ml-1">
                  {t.inicio}–{t.termino}
                </span>
              </div>

              {/* Professor + local */}
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-1">
                <User size={11} />
                <span className="truncate">{t.professor}</span>
              </div>
              {t.local && (
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                  <MapPin size={11} />
                  <span className="truncate">{t.local}</span>
                </div>
              )}

              {/* Occupancy */}
              <OccBar used={t.vagasOcupadas} total={t.vagasTotais} cor={t.cor} />
            </div>
          );
        })}

        {/* Add card */}
        <button onClick={openWizard}
          className="rounded-2xl border border-dashed flex items-center justify-center gap-2 py-8 text-sm font-semibold transition-all hover:bg-card"
          style={{ borderColor: "rgba(198,163,78,0.25)", color: "rgba(198,163,78,0.6)", minHeight: 180 }}>
          <Plus size={18} /> Nova turma
        </button>
      </div>

      {/* ── Wizard slide-over ─────────────────────────────────────────────── */}
      {showWizard && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={closeWizard} />

          {/* Panel */}
          <div className="fixed right-0 top-0 h-full z-50 flex flex-col"
            style={{ width: 480, background: "#0f1118", borderLeft: "1px solid rgba(255,255,255,0.08)" }}>

            {/* Panel header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div>
                <p className="text-lg font-bold text-foreground" style={{ fontFamily: "Montserrat,sans-serif" }}>
                  Nova turma
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{STEP_LABELS[stepIdx]}</p>
              </div>
              <button onClick={closeWizard}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-secondary/50 transition-colors text-muted-foreground">
                <X size={16} />
              </button>
            </div>

            {/* Step progress */}
            <div className="flex gap-1.5 px-6 py-4 border-b border-border">
              {WIZARD_STEPS.map((s, i) => (
                <div key={s} className="flex-1 flex flex-col gap-1.5">
                  <div className="h-1 rounded-full transition-all"
                    style={{ background: i <= stepIdx ? (i < stepIdx ? "#22c55e" : "#C6A34E") : "rgba(255,255,255,0.1)" }} />
                  <p className="text-[10px] text-muted-foreground font-medium">{STEP_LABELS[i]}</p>
                </div>
              ))}
            </div>

            {/* Step content */}
            <div className="flex-1 overflow-y-auto px-6 py-6">

              {wizStep === "identificacao" && (
                <div className="space-y-5">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">Nome da turma *</label>
                    <input
                      value={wiz.nome}
                      onChange={e => setWiz(w => ({ ...w, nome: e.target.value }))}
                      placeholder="Ex: Jiu-Jitsu Adultos"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">Modalidade *</label>
                    <div className="grid grid-cols-2 gap-2">
                      {MODALIDADES.map(m => {
                        const cor = MODALIDADE_CORES[m];
                        const active = wiz.modalidade === m;
                        return (
                          <button key={m} onClick={() => setWiz(w => ({ ...w, modalidade: m }))}
                            className="flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-semibold text-left transition-all"
                            style={active
                              ? { background: `${cor}18`, borderColor: `${cor}60`, color: cor }
                              : { borderColor: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.55)", background: "rgba(255,255,255,0.02)" }}>
                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: cor }} />
                            {m}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">Vagas totais</label>
                    <input
                      type="number"
                      value={wiz.vagasTotais}
                      onChange={e => setWiz(w => ({ ...w, vagasTotais: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-card text-sm text-foreground focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              )}

              {wizStep === "agenda" && (
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-3">Dias da semana *</label>
                    <div className="flex gap-2 flex-wrap">
                      {DIAS_SEMANA.map(d => {
                        const active = wiz.dias.includes(d);
                        const cor = MODALIDADE_CORES[wiz.modalidade] ?? "#C6A34E";
                        return (
                          <button key={d} onClick={() => toggleDia(d)}
                            className="px-3 py-2 rounded-xl text-sm font-bold transition-all"
                            style={active
                              ? { background: cor, color: "#0B0D12" }
                              : { background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.45)", border: "1px solid rgba(255,255,255,0.08)" }}>
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1 mb-2">
                        <Clock size={11} /> Início *
                      </label>
                      <input type="time"
                        value={wiz.inicio}
                        onChange={e => setWiz(w => ({ ...w, inicio: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-card text-sm text-foreground focus:outline-none transition-colors" />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1 mb-2">
                        <Clock size={11} /> Término *
                      </label>
                      <input type="time"
                        value={wiz.termino}
                        onChange={e => setWiz(w => ({ ...w, termino: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-card text-sm text-foreground focus:outline-none transition-colors" />
                    </div>
                  </div>
                </div>
              )}

              {wizStep === "detalhes" && (
                <div className="space-y-5">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1 mb-2">
                      <User size={11} /> Professor <span className="normal-case font-normal">(opcional)</span>
                    </label>
                    <div className="relative">
                      <select
                        value={wiz.professor}
                        onChange={e => setWiz(w => ({ ...w, professor: e.target.value }))}
                        className="w-full appearance-none px-4 py-3 rounded-xl border border-border bg-card text-sm text-foreground focus:outline-none transition-colors pr-10"
                        style={{ colorScheme: "dark" }}>
                        <option value="">— Selecionar professor —</option>
                        {PERFIS.filter(p => p.roles.includes("professor")).map(p => (
                          <option key={p.id} value={p.nome}>{p.nome}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1 mb-2">
                      <MapPin size={11} /> Local <span className="normal-case font-normal">(opcional)</span>
                    </label>
                    <input
                      placeholder="Ex: Tatame Principal"
                      value={wiz.local}
                      onChange={e => setWiz(w => ({ ...w, local: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors" />
                  </div>
                </div>
              )}

              {wizStep === "confirmacao" && (
                <div>
                  <p className="text-sm text-muted-foreground mb-5">Revise os dados antes de criar a turma.</p>

                  {/* Preview card */}
                  <div className="rounded-2xl p-5 border mb-5"
                    style={{ background: `${MODALIDADE_CORES[wiz.modalidade] ?? "#C6A34E"}10`, borderColor: `${MODALIDADE_CORES[wiz.modalidade] ?? "#C6A34E"}40` }}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: MODALIDADE_CORES[wiz.modalidade] ?? "#C6A34E" }} />
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: MODALIDADE_CORES[wiz.modalidade] ?? "#C6A34E" }}>
                        {wiz.modalidade}
                      </span>
                    </div>
                    <p className="text-base font-bold text-foreground mb-3" style={{ fontFamily: "Montserrat,sans-serif" }}>{wiz.nome}</p>
                    <div className="flex gap-1 flex-wrap mb-2">
                      {wiz.dias.map(d => (
                        <span key={d} className="text-xs font-semibold px-2 py-0.5 rounded-md"
                          style={{ background: `${MODALIDADE_CORES[wiz.modalidade]}22`, color: MODALIDADE_CORES[wiz.modalidade] ?? "#C6A34E" }}>
                          {d}
                        </span>
                      ))}
                      <span className="text-xs text-muted-foreground ml-1">{wiz.inicio}–{wiz.termino}</span>
                    </div>
                    {wiz.professor && <p className="text-xs text-muted-foreground">Prof. {wiz.professor}</p>}
                    {wiz.local && <p className="text-xs text-muted-foreground">{wiz.local}</p>}
                  </div>

                  <div className="space-y-2">
                    {[
                      ["Vagas", `${wiz.vagasTotais} vagas`],
                      wiz.professor ? ["Professor", wiz.professor] : null,
                      wiz.local ? ["Local", wiz.local] : null,
                    ].filter(Boolean).map(([k, v]) => (
                      <div key={k as string} className="flex items-center justify-between py-2.5 border-b border-border/50">
                        <span className="text-xs text-muted-foreground">{k}</span>
                        <span className="text-sm font-semibold text-foreground">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-border">
              <button onClick={stepIdx === 0 ? closeWizard : back}
                className="px-4 py-2 rounded-xl text-sm font-semibold border border-border text-muted-foreground hover:bg-secondary/50 transition-colors">
                {stepIdx === 0 ? "Cancelar" : "Voltar"}
              </button>
              {wizStep === "confirmacao" ? (
                <button onClick={criar}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all"
                  style={{ background: "#C6A34E", color: "#0B0D12" }}>
                  <Check size={14} /> Criar turma
                </button>
              ) : (
                <button onClick={next} disabled={!canNext()}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: canNext() ? "#C6A34E" : "rgba(198,163,78,0.3)", color: "#0B0D12" }}>
                  Próximo <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ── Tab: Doações ──────────────────────────────────────────────────────────────
interface DoacaoItem {
  id: string;
  ativo: boolean;
  codigo: string;
  descricao: string;
}

const ITENS_INICIAIS: DoacaoItem[] = [
  { id: "1", ativo: true, codigo: "food_1kg",  descricao: "1 KG de alimento não perecível" },
  { id: "2", ativo: true, codigo: "cookies",   descricao: "1 pacote de bolacha" },
  { id: "3", ativo: true, codigo: "coffee",    descricao: "1 pacote de café" },
  { id: "4", ativo: true, codigo: "juice",     descricao: "1 pacote de suco" },
  { id: "5", ativo: true, codigo: "other",     descricao: "Outra forma de apoio" },
];

function DoacoesTab() {
  const [itens, setItens] = useState<DoacaoItem[]>(ITENS_INICIAIS);
  const [mensagem, setMensagem] = useState(
    "Muito obrigado pelo seu apoio! Lembre-se de levar a sua doação no próximo treino. Oss!"
  );
  const [saved, setSaved] = useState(false);

  const update = (id: string, field: keyof DoacaoItem, value: string | boolean) =>
    setItens(prev => prev.map(it => it.id === id ? { ...it, [field]: value } : it));

  const remove = (id: string) => setItens(prev => prev.filter(it => it.id !== id));

  const addItem = () =>
    setItens(prev => [...prev, {
      id: Date.now().toString(), ativo: true, codigo: "", descricao: ""
    }]);

  const salvar = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Itens de doação */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">
          Itens de Doação
        </h2>
        <p className="text-xs text-muted-foreground mb-5"
          style={{ color: "rgba(255,255,255,0.35)" }}>
          Configure os itens disponíveis para doação mensal no aplicativo.
          Desative itens para ocultá-los sem excluir.
        </p>

        {/* Header row */}
        <div className="grid gap-x-3 mb-2 px-1"
          style={{ gridTemplateColumns: "32px 1fr 2fr 32px" }}>
          <span className="text-[10px] font-bold uppercase tracking-widest"
            style={{ color: "rgba(255,255,255,0.3)" }}>Ativo</span>
          <span className="text-[10px] font-bold uppercase tracking-widest"
            style={{ color: "rgba(255,255,255,0.3)" }}>Código</span>
          <span className="text-[10px] font-bold uppercase tracking-widest"
            style={{ color: "rgba(255,255,255,0.3)" }}>Descrição exibida no app</span>
          <span />
        </div>

        {/* Items */}
        <div className="space-y-2">
          {itens.map((item) => (
            <div key={item.id}
              className="grid gap-x-3 items-center group rounded-xl px-3 py-2.5 transition-colors"
              style={{
                gridTemplateColumns: "32px 1fr 2fr 32px",
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}>
              {/* Toggle */}
              <button
                onClick={() => update(item.id, "ativo", !item.ativo)}
                className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-all"
                style={{
                  background: item.ativo ? "#C6A34E" : "rgba(255,255,255,0.08)",
                  border: item.ativo ? "none" : "1px solid rgba(255,255,255,0.15)",
                }}>
                {item.ativo && <Check size={11} color="#0B0D12" strokeWidth={3} />}
              </button>

              {/* Código */}
              <input
                value={item.codigo}
                onChange={e => update(item.id, "codigo", e.target.value)}
                placeholder="codigo"
                className="bg-transparent text-sm text-foreground outline-none w-full font-mono"
                style={{
                  opacity: item.ativo ? 1 : 0.4,
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  paddingBottom: 2,
                }}
              />

              {/* Descrição */}
              <input
                value={item.descricao}
                onChange={e => update(item.id, "descricao", e.target.value)}
                placeholder="Descrição exibida no app"
                className="bg-transparent text-sm text-foreground outline-none w-full"
                style={{
                  opacity: item.ativo ? 1 : 0.4,
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  paddingBottom: 2,
                }}
              />

              {/* Remove */}
              <button
                onClick={() => remove(item.id)}
                className="w-6 h-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-auto"
                style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444" }}>
                <X size={12} strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </div>

        {/* Add item */}
        <button
          onClick={addItem}
          className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm transition-colors"
          style={{
            border: "1px dashed rgba(255,255,255,0.12)",
            color: "rgba(255,255,255,0.35)",
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = "#C6A34E";
            (e.currentTarget as HTMLButtonElement).style.color = "#C6A34E";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.12)";
            (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.35)";
          }}>
          <Plus size={14} />
          Adicionar item
        </button>
      </div>

      {/* Mensagem de agradecimento */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">
          Mensagem de Agradecimento
        </h2>
        <p className="text-xs mb-4" style={{ color: "rgba(255,255,255,0.35)" }}>
          Exibida na tela de sucesso do app após o registro da doação.
        </p>
        <textarea
          rows={4}
          value={mensagem}
          onChange={e => setMensagem(e.target.value)}
          className="w-full rounded-xl px-4 py-3 text-sm text-foreground resize-none outline-none transition-colors"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
          onFocus={e => (e.target.style.borderColor = "#C6A34E")}
          onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.07)")}
        />
      </div>

      {/* Save */}
      <div>
        <button
          onClick={salvar}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all"
          style={{ background: "#C6A34E", color: "#0B0D12" }}>
          {saved ? <><Check size={14} strokeWidth={2.5} /> Salvo!</> : "Salvar configurações"}
        </button>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "cadastro", label: "Cadastro",       icon: <Building2 size={15} /> },
  { id: "faixas",   label: "Faixas Etárias", icon: <GraduationCap size={15} /> },
  { id: "turmas",   label: "Turmas",         icon: <Users size={15} /> },
  { id: "doacoes",  label: "Doações",        icon: <Banknote size={15} /> },
];

export default function ConfiguracoesPage() {
  const [tab, setTab] = useState<Tab>("cadastro");

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-wide text-foreground"
          style={{ fontFamily: "Montserrat, sans-serif" }}>CONFIGURAÇÕES</h1>
        <p className="text-sm text-muted-foreground mt-1">Configurações do projeto</p>
      </div>

      {/* Tab pills */}
      <div className="flex items-center gap-2 mb-8 p-1 rounded-2xl border border-border w-fit"
        style={{ background: "rgba(255,255,255,0.02)" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={tab === t.id
              ? { background: "#C6A34E", color: "#0B0D12" }
              : { color: "rgba(255,255,255,0.45)" }}>
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "cadastro" && <CadastroTab />}
      {tab === "faixas"   && <FaixasTab />}
      {tab === "turmas"   && <TurmasTab />}
      {tab === "doacoes"  && <DoacoesTab />}
    </div>
  );
}
