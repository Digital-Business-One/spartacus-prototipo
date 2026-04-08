import { useState, useRef, useEffect, useCallback } from "react";
import {
  ChevronRight, Users, ShieldCheck, Plus, Search, Check,
  Info, MoreVertical, X, MapPin, Mail, User,
  Cake, Phone, Trash2, UserPlus
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────
interface Role {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  acesso: "app" | "backoffice" | "ambos" | "restrito" | "leitura";
  caps: string[];
  warning?: string;
  badge?: string;
}

interface RoleUser {
  id: string;
  nome: string;
  email: string;
  avatar: string;
  telefone?: string;
  nascimento?: string;
  idade?: number;
  endereco?: string;
}

// ── Role definitions ─────────────────────────────────────────────────────────
const ROLES: Role[] = [
  {
    id: "aluno",
    label: "Aluno",
    subtitle: "Praticante de artes marciais",
    description: "Praticante ativo no projeto. Tem acesso ao aplicativo para visualizar sua frequência, anamnese, eventos e comunicados da escola.",
    icon: <span className="text-3xl select-none">🥋</span>,
    iconBg: "rgba(59,130,246,0.12)",
    iconColor: "#3b82f6",
    acesso: "app",
    caps: [
      "Visualizar frequência pessoal",
      "Acompanhar evolução e graduação",
      "Receber notificações da escola",
      "Acessar calendário e eventos",
      "Registrar doações",
    ],
  },
  {
    id: "responsavel",
    label: "Responsável",
    subtitle: "Responsável por aluno menor de idade",
    description: "Pai, mãe ou responsável legal por um aluno menor de idade. Acessa os dados do dependente e autoriza cadastros e anamneses.",
    icon: <span className="text-3xl select-none">👨‍👧</span>,
    iconBg: "rgba(34,197,94,0.12)",
    iconColor: "#22c55e",
    acesso: "app",
    caps: [
      "Visualizar dados do dependente",
      "Assinar autorização de anamnese",
      "Receber notificações do dependente",
      "Acompanhar frequência do dependente",
    ],
  },
  {
    id: "professor",
    label: "Professor",
    subtitle: "Acesso completo às turmas e alunos",
    description: "Professor titular da escola. Registra presenças, acompanha evolução dos alunos e tem acesso ao backoffice de turmas.",
    icon: <span className="text-3xl select-none">🥇</span>,
    iconBg: "rgba(198,163,78,0.12)",
    iconColor: "#C6A34E",
    acesso: "ambos",
    caps: [
      "Registrar e validar frequência em turmas",
      "Visualizar e editar alunos da turma",
      "Acessar backoffice de turmas e modalidades",
      "Lançar avaliações e graduações",
      "Gerenciar horários e agenda de aulas",
    ],
  },
  {
    id: "instrutor",
    label: "Instrutor",
    subtitle: "Instrutor auxiliar com acesso reduzido",
    description: "Instrutor auxiliar que apoia o professor titular. Pode registrar presenças e visualizar dados dos alunos, mas sem permissões de edição.",
    icon: <span className="text-3xl select-none">🎯</span>,
    iconBg: "rgba(251,146,60,0.12)",
    iconColor: "#fb923c",
    acesso: "restrito",
    caps: [
      "Registrar presença em turmas",
      "Visualizar lista de alunos (somente leitura)",
      "Acessar calendário de aulas",
    ],
  },
  {
    id: "assistente",
    label: "Assistente",
    subtitle: "Operador com acesso total ao sistema",
    description: "Perfil de operação plena. Faz tudo o que o Professor e o Controlador fazem: valida frequências e doações, configura turmas, modalidades, agenda e campeonatos, aprova matrículas e revisa cadastros. Tem acesso irrestrito ao aplicativo e ao backoffice.",
    icon: <span className="text-3xl select-none">🛠️</span>,
    iconBg: "rgba(167,139,250,0.12)",
    iconColor: "#a78bfa",
    acesso: "ambos",
    badge: "FULL",
    caps: [
      "Validar frequência e doações de alunos",
      "Configurar turmas, modalidades e agenda",
      "Cadastrar eventos e campeonatos",
      "Aprovar matrículas criadas",
      "Revisar e editar cadastros de usuários",
      "Acesso completo ao app e backoffice",
    ],
  },
  {
    id: "apoiador",
    label: "Apoiador",
    subtitle: "Apoiador da comunidade (pessoa física)",
    description: "Membro da comunidade que apoia o projeto com doações ou tempo voluntário. Não pratica, mas contribui com a missão da escola.",
    icon: <span className="text-3xl select-none">❤️</span>,
    iconBg: "rgba(239,68,68,0.12)",
    iconColor: "#ef4444",
    acesso: "app",
    caps: [
      "Registrar contribuições e doações",
      "Receber comunicados do projeto",
      "Visualizar eventos abertos",
    ],
  },
  {
    id: "patrocinador",
    label: "Patrocinador",
    subtitle: "Patrocinador do projeto (PF ou PJ)",
    description: "Pessoa física ou jurídica que patrocina financeiramente o projeto. Pode ser um comércio parceiro, empresa ou investidor.",
    icon: <span className="text-3xl select-none">🏢</span>,
    iconBg: "rgba(168,85,247,0.12)",
    iconColor: "#a855f7",
    acesso: "app",
    caps: [
      "Visualizar relatório de impacto",
      "Receber comunicados exclusivos de patrocinadores",
      "Acesso a mídia de visibilidade da marca",
    ],
  },
  {
    id: "controlador",
    label: "Controlador",
    subtitle: "Diretor · Proprietário · Responsável máximo",
    description: "O Controlador é o titular do projeto — diretor, dono ou proprietário da escola. Tem acesso irrestrito ao backoffice e é o responsável legal pelo tratamento de dados dos membros (conforme a LGPD).",
    icon: <span className="text-3xl select-none">👑</span>,
    iconBg: "rgba(198,163,78,0.15)",
    iconColor: "#C6A34E",
    acesso: "ambos",
    badge: "ADMIN",
    caps: [
      "Acesso irrestrito ao backoffice",
      "Gerenciar permissões e perfis de todos os usuários",
      "Aprovar e bloquear operadores",
      "Configurar integrações e módulos do sistema",
      "Exportar e excluir dados (LGPD)",
      "Definir planos, mensalidades e financeiro",
      "Responsável legal pelo tratamento de dados",
    ],
    warning: "Apenas uma pessoa deve ter o perfil Controlador por projeto. Atribua com responsabilidade.",
  },
  {
    id: "mestre",
    label: "Mestre",
    subtitle: "Visualização de indicadores e relatórios",
    description: "Perfil de observação estratégica. Tem acesso somente leitura a KPIs, índices, indicadores, turmas, calendário e cadastro de alunos. Ideal para mestres, diretores técnicos ou auditores que precisam acompanhar sem interferir.",
    icon: <span className="text-3xl select-none">🧘</span>,
    iconBg: "rgba(6,182,212,0.12)",
    iconColor: "#06b6d4",
    acesso: "leitura",
    badge: "READ",
    caps: [
      "Visualizar KPIs e indicadores gerais",
      "Acompanhar índices de frequência e doações",
      "Ver turmas e modalidades (somente leitura)",
      "Consultar calendário e eventos",
      "Acessar cadastro de alunos (somente leitura)",
    ],
  },
  {
    id: "social",
    label: "Social",
    subtitle: "Criador de conteúdo e gestor de eventos",
    description: "Perfil voltado para quem gerencia a comunicação e o calendário público da escola. Pode publicar notícias, criar eventos, campeonatos e comunicados no aplicativo, sem acesso a dados sensíveis dos alunos.",
    icon: <span className="text-3xl select-none">📣</span>,
    iconBg: "rgba(6,182,212,0.12)",
    iconColor: "#06b6d4",
    acesso: "backoffice",
    caps: [
      "Publicar notícias e comunicados no app",
      "Criar e gerenciar eventos",
      "Cadastrar campeonatos e torneios",
      "Gerenciar galeria de fotos e vídeos",
      "Visualizar lista de inscritos em eventos",
    ],
  },
];

// ── Mock users ────────────────────────────────────────────────────────────────
const ALL_USERS: Record<string, RoleUser> = {
  "1": { id: "1", nome: "Pedro Silva Santos",    email: "pedro.silva@email.com",              avatar: "PS", telefone: "(11) 98765-4321", nascimento: "14/03/2015", idade: 11, endereco: "Rua das Flores, 42, Jardins — São Paulo/SP" },
  "2": { id: "2", nome: "Maria Silva Santos",     email: "maria.silva@gmail.com",              avatar: "MS", telefone: "(11) 97654-3210", nascimento: "22/07/1982", idade: 43, endereco: "Rua das Flores, 42, Jardins — São Paulo/SP" },
  "3": { id: "3", nome: "Istanrley A. Amaral",   email: "istanrleya@gmail.com",              avatar: "IA", telefone: "(11) 96543-2109", nascimento: "05/11/1992", idade: 32, endereco: "Av. Paulista, 1578, Bela Vista — São Paulo/SP" },
  "4": { id: "4", nome: "Farmácia Saúde Total",  email: "contato@saudetotal.com",             avatar: "ST", telefone: "(11) 3456-7890", nascimento: "—",          idade: undefined, endereco: "Rua Augusta, 200, Consolação — São Paulo/SP" },
  "5": { id: "5", nome: "Ed Fernando Barros",    email: "ed.barros@digitalbusinessone.com",   avatar: "EF", telefone: "(11) 95432-1098", nascimento: "10/06/1979", idade: 45, endereco: "Al. Santos, 700, Cerqueira César — São Paulo/SP" },
  "6": { id: "6", nome: "Carlos Eduardo Lima",   email: "carlos.lima@email.com",              avatar: "CL", telefone: "(11) 94321-0987", nascimento: "18/09/1988", idade: 36, endereco: "Rua Vergueiro, 310, Vila Mariana — São Paulo/SP" },
};

const ROLE_USER_IDS: Record<string, string[]> = {
  aluno:       ["1"],
  responsavel: ["2"],
  professor:   ["3"],
  instrutor:   [],
  assistente:  ["6"],
  apoiador:    ["2"],
  patrocinador:["4"],
  controlador: ["5"],
  mestre:      [],
  social:      ["3"],
};

const ACESSO_LABEL: Record<string, { label: string; color: string; bg: string }> = {
  app:        { label: "App",                color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
  backoffice: { label: "Backoffice",         color: "#C6A34E", bg: "rgba(198,163,78,0.12)" },
  ambos:      { label: "App + Backoffice",   color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
  restrito:   { label: "Acesso restrito",    color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  leitura:    { label: "Somente leitura",    color: "#06b6d4", bg: "rgba(6,182,212,0.12)" },
};

// ── Avatar ────────────────────────────────────────────────────────────────────
function Av({ initials, color, size = 32 }: { initials: string; color: string; size?: number }) {
  return (
    <div
      className="rounded-full flex items-center justify-center font-bold shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.32, background: `${color}22`, color, border: `1.5px solid ${color}44`, fontFamily: "Montserrat, sans-serif" }}>
      {initials}
    </div>
  );
}

// ── Column 1: frozen role list ─────────────────────────────────────────────────
function Col1({ selected, onSelect }: { selected: Role | null; onSelect: (r: Role) => void }) {
  const [search, setSearch] = useState("");
  const filtered = ROLES.filter(r => r.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full border-r border-border bg-card" style={{ width: 248, minWidth: 248 }}>
      <div className="px-4 pt-4 pb-3 border-b border-border">
        <p className="text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: "#C6A34E" }}>Perfis de acesso</p>
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search" placeholder="Buscar perfil..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1"
            style={{ "--tw-ring-color": "#C6A34E55" } as React.CSSProperties}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-1.5">
        {filtered.map(role => {
          const count = (ROLE_USER_IDS[role.id] || []).length;
          const active = selected?.id === role.id;
          return (
            <button key={role.id} onClick={() => onSelect(role)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all hover:bg-secondary/40"
              style={active
                ? { background: "rgba(198,163,78,0.08)", borderLeft: "3px solid #C6A34E" }
                : { borderLeft: "3px solid transparent" }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl shrink-0" style={{ background: role.iconBg }}>
                {role.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-sm font-semibold text-foreground truncate" style={active ? { color: "#C6A34E" } : {}}>{role.label}</span>
                  {role.badge && (
                    <span className="text-xs px-1 py-0.5 rounded font-bold shrink-0"
                      style={{ background: `${role.iconColor}25`, color: role.iconColor, fontSize: "8px", letterSpacing: "0.05em" }}>
                      {role.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{count} {count === 1 ? "usuário" : "usuários"}</p>
              </div>
              <ChevronRight size={13} className="shrink-0 text-muted-foreground"
                style={active ? { color: "#C6A34E", transform: "translateX(2px)" } : {}} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Column 2: role detail ─────────────────────────────────────────────────────
function Col2({
  role, usersOpen, onToggleUsers, onAssign
}: {
  role: Role;
  usersOpen: boolean;
  onToggleUsers: () => void;
  onAssign: () => void;
}) {
  const acesso = ACESSO_LABEL[role.acesso];
  const count = (ROLE_USER_IDS[role.id] || []).length;

  return (
    <div className="flex flex-col h-full border-r border-border" style={{ width: 320, minWidth: 320 }}>
      {/* Role header */}
      <div className="px-5 py-4 border-b border-border shrink-0" style={{ background: role.iconBg }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-3xl shrink-0"
            style={{ background: `${role.iconColor}22`, border: `1.5px solid ${role.iconColor}44` }}>
            {role.icon}
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>{role.label}</h2>
            <p className="text-xs text-muted-foreground leading-snug">{role.subtitle}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: acesso.bg, color: acesso.color }}>
          <ShieldCheck size={10} /> {acesso.label}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Description */}
        <div className="px-5 py-4 border-b border-border">
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#C6A34E" }}>Sobre este perfil</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{role.description}</p>
          {role.warning && (
            <div className="mt-3 flex items-start gap-2 p-3 rounded-lg" style={{ background: "rgba(198,163,78,0.08)", border: "1px solid rgba(198,163,78,0.2)" }}>
              <Info size={12} className="shrink-0 mt-0.5" style={{ color: "#C6A34E" }} />
              <p className="text-xs" style={{ color: "#C6A34E" }}>{role.warning}</p>
            </div>
          )}
        </div>

        {/* Permissions */}
        <div className="px-5 py-4 border-b border-border">
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Permissões</p>
          <div className="space-y-2">
            {role.caps.map((cap, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: `${role.iconColor}20` }}>
                  <Check size={9} style={{ color: role.iconColor }} />
                </div>
                <span className="text-xs text-foreground leading-relaxed">{cap}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Users — submenu row */}
        <div className="px-2 py-2">
          <button
            onClick={onToggleUsers}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all hover:bg-secondary/50 group"
            style={usersOpen
              ? { background: `${role.iconColor}10`, border: `1px solid ${role.iconColor}33` }
              : { border: "1px solid transparent" }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: `${role.iconColor}18` }}>
              <Users size={15} style={{ color: role.iconColor }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">Usuários</p>
              <p className="text-xs text-muted-foreground">{count} {count === 1 ? "usuário atribuído" : "usuários atribuídos"}</p>
            </div>
            <ChevronRight
              size={14}
              className="shrink-0 text-muted-foreground transition-transform duration-200"
              style={usersOpen ? { color: role.iconColor, transform: "rotate(90deg)" } : {}} />
          </button>

          {/* Atribuir button below submenu */}
          <button onClick={onAssign} className="w-full flex items-center justify-center gap-1.5 mt-1 py-2 rounded-xl text-xs font-semibold border border-dashed border-border text-muted-foreground transition-colors"
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = `${role.iconColor}55`; (e.currentTarget as HTMLButtonElement).style.color = role.iconColor; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = ""; (e.currentTarget as HTMLButtonElement).style.color = ""; }}>
            <Plus size={11} /> Atribuir usuário
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Highlight matching text ───────────────────────────────────────────────────
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded px-0.5" style={{ background: "rgba(198,163,78,0.35)", color: "#C6A34E", fontWeight: 700 }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

// ── Assign Modal ──────────────────────────────────────────────────────────────
function AssignModal({
  role, open, onClose
}: {
  role: Role;
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [added, setAdded] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery("");
      setAdded(new Set());
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();
  const results = Object.values(ALL_USERS).filter(u =>
    !q || u.nome.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>

      {/* Modal "bolão" */}
      <div
        className="relative flex flex-col w-full mx-4"
        style={{
          maxWidth: 460,
          background: "#13151d",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: 28,
          boxShadow: "0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(198,163,78,0.08)",
          overflow: "hidden",
        }}>

        {/* ── Search header ── */}
        <div className="px-5 pt-5 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: `${role.iconColor}20` }}>
                <UserPlus size={15} style={{ color: role.iconColor }} />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>
                  Atribuir usuário
                </p>
                <p className="text-xs text-muted-foreground">Perfil: <span style={{ color: role.iconColor }}>{role.label}</span></p>
              </div>
            </div>
            <button onClick={onClose}
              className="w-7 h-7 rounded-full flex items-center justify-center transition-colors hover:bg-secondary/60"
              style={{ color: "rgba(255,255,255,0.4)" }}>
              <X size={14} />
            </button>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2"
              style={{ color: q ? role.iconColor : "rgba(255,255,255,0.25)" }} />
            <input
              ref={inputRef}
              type="text"
              placeholder="Buscar por nome ou e-mail..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-11 pr-10 py-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none transition-all"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: `1.5px solid ${q ? `${role.iconColor}55` : "rgba(255,255,255,0.07)"}`,
                borderRadius: 16,
                caretColor: role.iconColor,
              }}
            />
            {query && (
              <button onClick={() => setQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center transition-colors"
                style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}>
                <X size={10} />
              </button>
            )}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "rgba(255,255,255,0.05)" }} />

        {/* ── Results list ── */}
        <div className="overflow-y-auto px-3 py-3" style={{ maxHeight: 340 }}>
          {results.length === 0 ? (
            <div className="py-10 text-center">
              <Users size={28} className="mx-auto mb-2 opacity-20 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Nenhum usuário encontrado</p>
              <p className="text-xs text-muted-foreground mt-0.5 opacity-70">Tente outro nome ou e-mail</p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map(u => {
                const isAdded = added.has(u.id);
                return (
                  <div
                    key={u.id}
                    className="flex items-center gap-3.5 px-3.5 py-3 rounded-2xl cursor-pointer transition-all group"
                    style={{
                      background: isAdded ? `${role.iconColor}12` : "transparent",
                      border: isAdded ? `1px solid ${role.iconColor}30` : "1px solid transparent",
                    }}
                    onMouseEnter={e => { if (!isAdded) (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.04)"; }}
                    onMouseLeave={e => { if (!isAdded) (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}
                    onClick={() => setAdded(prev => {
                      const next = new Set(prev);
                      isAdded ? next.delete(u.id) : next.add(u.id);
                      return next;
                    })}
                  >
                    {/* Avatar */}
                    <Av initials={u.avatar} color={isAdded ? role.iconColor : "rgba(255,255,255,0.35)"} size={42} />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        <Highlight text={u.nome} query={query} />
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        <Highlight text={u.email} query={query} />
                      </p>
                      {u.idade !== undefined && (
                        <p className="text-xs mt-1 font-medium"
                          style={{ color: "rgba(255,255,255,0.3)" }}>
                          {u.idade} anos
                        </p>
                      )}
                    </div>

                    {/* Add / Added indicator */}
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all"
                      style={isAdded
                        ? { background: `${role.iconColor}25`, border: `1.5px solid ${role.iconColor}60` }
                        : { background: "rgba(255,255,255,0.05)", border: "1.5px solid rgba(255,255,255,0.1)" }}>
                      {isAdded
                        ? <Check size={13} style={{ color: role.iconColor }} />
                        : <Plus size={13} style={{ color: "rgba(255,255,255,0.35)" }} />}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div style={{ height: 1, background: "rgba(255,255,255,0.05)" }} />
        <div className="px-5 py-4 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {added.size > 0
              ? <><span className="font-semibold" style={{ color: role.iconColor }}>{added.size}</span> selecionado{added.size > 1 ? "s" : ""}</>
              : "Clique em um usuário para selecioná-lo"}
          </p>
          <div className="flex gap-2">
            <button onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-border hover:bg-secondary/50 transition-colors text-muted-foreground">
              Cancelar
            </button>
            <button
              disabled={added.size === 0}
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
              style={added.size > 0
                ? { background: role.iconColor, color: "#0B0D12", cursor: "pointer" }
                : { background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.25)", cursor: "not-allowed" }}>
              Atribuir{added.size > 0 ? ` (${added.size})` : ""}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Column 3: user list ───────────────────────────────────────────────────────
function Col3({
  role, selectedUserId, onSelectUser, onAssign
}: {
  role: Role;
  selectedUserId: string | null;
  onSelectUser: (u: RoleUser | null) => void;
  onAssign: () => void;
}) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const ids = ROLE_USER_IDS[role.id] || [];
  const users = ids.map(id => ALL_USERS[id]).filter(Boolean);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="flex flex-col h-full border-r border-border" style={{ width: 280, minWidth: 280 }}>
      <div className="px-4 py-3 border-b border-border shrink-0 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#C6A34E" }}>Usuários</p>
          <p className="text-xs text-muted-foreground mt-0.5">{role.label} · {users.length} {users.length === 1 ? "membro" : "membros"}</p>
        </div>
        <button onClick={onAssign} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-opacity hover:opacity-80"
          style={{ background: `${role.iconColor}18`, color: role.iconColor }}>
          <Plus size={11} /> Atribuir
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 px-2 relative">
        {users.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-border mx-2 mt-2">
            <Users size={22} className="mx-auto mb-2 opacity-20 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Nenhum usuário com este perfil</p>
          </div>
        ) : (
          <div className="space-y-1">
            {users.map(u => {
              const active = selectedUserId === u.id;
              return (
                <div key={u.id} className="relative group">
                  <button
                    onClick={() => onSelectUser(active ? null : u)}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all"
                    style={active
                      ? { background: `${role.iconColor}12`, border: `1px solid ${role.iconColor}33` }
                      : { border: "1px solid transparent", background: "transparent" }}
                    onMouseEnter={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.04)"; }}
                    onMouseLeave={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}>
                    <Av initials={u.avatar} color={role.iconColor} size={36} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{u.nome}</p>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                    </div>
                    {/* Spacer for ⋮ button */}
                    <div style={{ width: 28 }} />
                  </button>

                  {/* ⋮ menu trigger — absolutely positioned over card */}
                  <div className="absolute right-3 top-1/2 -translate-y-1/2" ref={openMenu === u.id ? menuRef : undefined}>
                    <button
                      onClick={e => { e.stopPropagation(); setOpenMenu(openMenu === u.id ? null : u.id); }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                      style={openMenu === u.id
                        ? { background: "rgba(239,68,68,0.12)", color: "#ef4444", opacity: 1 }
                        : { background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)" }}>
                      <MoreVertical size={13} />
                    </button>

                    {/* Dropdown */}
                    {openMenu === u.id && (
                      <div className="absolute right-0 top-8 z-50 rounded-xl border border-border py-1 shadow-2xl"
                        style={{ background: "#1a1c24", minWidth: 180 }}>
                        <button
                          onClick={e => { e.stopPropagation(); setOpenMenu(null); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold text-left hover:bg-secondary/50 transition-colors"
                          style={{ color: "#ef4444" }}>
                          <Trash2 size={13} /> Remover do perfil
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Column 4: user detail ─────────────────────────────────────────────────────
function Col4({ user, role }: { user: RoleUser; role: Role }) {
  return (
    <div className="flex flex-col h-full" style={{ width: 280, minWidth: 280 }}>
      {/* Header */}
      <div className="px-5 py-4 border-b border-border shrink-0" style={{ background: `${role.iconColor}08` }}>
        <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Detalhes do usuário</p>
        <div className="flex items-center gap-3">
          <Av initials={user.avatar} color={role.iconColor} size={44} />
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground leading-tight truncate">{user.nome}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                style={{ background: `${role.iconColor}20`, color: role.iconColor, fontSize: "10px" }}>
                {role.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Detail list */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <Row icon={<Mail size={13} />} label="E-mail" value={user.email} color={role.iconColor} />
        {user.telefone && <Row icon={<Phone size={13} />} label="Telefone" value={user.telefone} color={role.iconColor} />}
        {user.nascimento && <Row icon={<Cake size={13} />} label="Nascimento" value={user.nascimento} color={role.iconColor} />}
        {user.idade !== undefined && (
          <Row icon={<User size={13} />} label="Idade" value={`${user.idade} anos`} color={role.iconColor} />
        )}
        {user.endereco && (
          <Row icon={<MapPin size={13} />} label="Endereço" value={user.endereco} color={role.iconColor} />
        )}

        {/* Other roles */}
        {(() => {
          const others = ROLES.filter(r =>
            r.id !== role.id && (ROLE_USER_IDS[r.id] || []).includes(user.id)
          );
          if (!others.length) return null;
          return (
            <div className="pt-2 border-t border-border">
              <p className="text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: "#C6A34E" }}>Outros perfis</p>
              <div className="space-y-1.5">
                {others.map(r => (
                  <div key={r.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                    style={{ background: `${r.iconColor}0a`, border: `1px solid ${r.iconColor}22` }}>
                    <span className="text-base">{r.icon}</span>
                    <span className="text-xs font-semibold text-foreground">{r.label}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

function Row({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: `${color}15`, color }}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-xs text-foreground mt-0.5 leading-snug break-words">{value}</p>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function SegurancaPage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [usersOpen, setUsersOpen]       = useState(false);
  const [selectedUser, setSelectedUser] = useState<RoleUser | null>(null);
  const [assignOpen, setAssignOpen]     = useState(false);
  const handleAssign = useCallback(() => setAssignOpen(true), []);

  const COL2_W = 320;

  // When a column to the right opens with user detail, slide col2 behind col1
  const offset = selectedUser !== null ? -COL2_W : 0;

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    setUsersOpen(false);
    setSelectedUser(null);
  };

  const handleToggleUsers = () => {
    const next = !usersOpen;
    setUsersOpen(next);
    if (!next) setSelectedUser(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="px-8 py-5 border-b border-border shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <ShieldCheck size={17} style={{ color: "#C6A34E" }} />
              <h1 className="text-2xl font-bold tracking-wide" style={{ fontFamily: "Montserrat, sans-serif" }}>
                IAM — GESTÃO DE ACESSO
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Gerencie perfis, permissões e vínculos de acesso dos usuários do projeto
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: "#C6A34E", color: "#0B0D12" }}>
            <Plus size={14} /> Novo perfil
          </button>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">IAM</span>
          {selectedRole && (
            <>
              <ChevronRight size={11} />
              <button onClick={() => { setUsersOpen(false); setSelectedUser(null); }}
                className="font-medium hover:text-foreground transition-colors" style={{ color: "#C6A34E" }}>
                {selectedRole.label}
              </button>
            </>
          )}
          {usersOpen && (
            <>
              <ChevronRight size={11} />
              <button onClick={() => setSelectedUser(null)}
                className="font-medium hover:text-foreground transition-colors" style={{ color: "#C6A34E" }}>
                Usuários
              </button>
            </>
          )}
          {selectedUser && (
            <>
              <ChevronRight size={11} />
              <span className="font-medium" style={{ color: "#C6A34E" }}>{selectedUser.nome.split(" ")[0]}</span>
            </>
          )}
        </div>
      </div>

      {/* Column navigator */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Col 1 — frozen (always visible, highest z) ── */}
        <div className="shrink-0 relative" style={{ zIndex: 20 }}>
          <Col1 selected={selectedRole} onSelect={handleSelectRole} />
        </div>

        {/* ── Sliding area ── */}
        <div className="flex-1 overflow-hidden relative">
          <div
            className="flex h-full absolute top-0 left-0"
            style={{
              transform: `translateX(${offset}px)`,
              transition: "transform 320ms cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            {/* Col 2 — role detail */}
            {selectedRole && (
              <Col2
                role={selectedRole}
                usersOpen={usersOpen}
                onToggleUsers={handleToggleUsers}
                onAssign={handleAssign}
              />
            )}

            {/* Col 3 — user list */}
            {selectedRole && usersOpen && (
              <Col3
                role={selectedRole}
                selectedUserId={selectedUser?.id ?? null}
                onSelectUser={setSelectedUser}
                onAssign={handleAssign}
              />
            )}

            {/* Col 4 — user detail */}
            {selectedRole && selectedUser && (
              <Col4 user={selectedUser} role={selectedRole} />
            )}
          </div>

          {/* Empty state when no role selected */}
          {!selectedRole && (
            <div className="flex flex-col items-center justify-center h-full text-center px-8" style={{ opacity: 0.4 }}>
              <ShieldCheck size={40} className="mb-3 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">Selecione um perfil</p>
              <p className="text-xs text-muted-foreground mt-1">Escolha um perfil de acesso na coluna ao lado para ver detalhes e gerenciar usuários</p>
            </div>
          )}
        </div>
      </div>

      {/* Assign modal — rendered at root so it covers everything */}
      {selectedRole && (
        <AssignModal
          role={selectedRole}
          open={assignOpen}
          onClose={() => setAssignOpen(false)}
        />
      )}
    </div>
  );
}
