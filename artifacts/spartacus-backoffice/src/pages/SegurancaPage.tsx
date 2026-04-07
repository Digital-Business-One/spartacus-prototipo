import { useState } from "react";
import {
  ChevronRight, Users, ShieldCheck, Crown, Megaphone,
  GraduationCap, UserCheck, Heart, Building2, Target, BookOpen,
  Check, X, Plus, Search, Pencil, Info
} from "lucide-react";

// ── Role definitions ────────────────────────────────────────────────────────
interface Role {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  acesso: "app" | "backoffice" | "ambos" | "restrito";
  caps: string[];
  warning?: string;
}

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
      "Acompanhar evolução / faixa",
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
      "Registrar presença em turmas",
      "Visualizar e editar alunos da turma",
      "Acessar backoffice de turmas",
      "Lançar avaliações e faixas",
      "Gerenciar horários de aula",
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
    description: "O Controlador é o titular do projeto — diretor, dono ou proprietário da escola. Tem acesso irrestrito ao backoffice e é o responsável legal pelo tratamento de dados dos membros (conforme a LGPD). Somente o Controlador pode configurar permissões, aprovar operadores e excluir dados permanentemente.",
    icon: <span className="text-3xl select-none">👑</span>,
    iconBg: "rgba(198,163,78,0.15)",
    iconColor: "#C6A34E",
    acesso: "ambos",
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

// Mock users per role
const ROLE_USERS: Record<string, { id: string; nome: string; email: string; avatar: string }[]> = {
  aluno:       [{ id: "1", nome: "Pedro Silva Santos",      email: "pedro.silva@email.com",    avatar: "PS" }],
  responsavel: [{ id: "2", nome: "Maria Silva Santos",      email: "maria.silva@gmail.com",    avatar: "MS" }],
  professor:   [{ id: "3", nome: "Istanrley A. Amaral",    email: "istanrleya@gmail.com",     avatar: "IA" }],
  instrutor:   [],
  apoiador:    [{ id: "2", nome: "Maria Silva Santos",      email: "maria.silva@gmail.com",    avatar: "MS" }],
  patrocinador:[{ id: "4", nome: "Farmácia Saúde Total",   email: "contato@saudetotal.com",   avatar: "ST" }],
  controlador: [{ id: "5", nome: "Ed Fernando Barros",     email: "ed.barros@digitalbusinessone.com", avatar: "EF" }],
  social:      [{ id: "3", nome: "Istanrley A. Amaral",    email: "istanrleya@gmail.com",     avatar: "IA" }],
};

const ACESSO_LABEL: Record<string, { label: string; color: string; bg: string }> = {
  app:        { label: "App",            color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
  backoffice: { label: "Backoffice",     color: "#C6A34E", bg: "rgba(198,163,78,0.12)" },
  ambos:      { label: "App + Backoffice", color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
  restrito:   { label: "Acesso restrito", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
};

// ── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ initials, color }: { initials: string; color: string }) {
  return (
    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
      style={{ background: `${color}22`, color, border: `1.5px solid ${color}44`, fontFamily: "Montserrat, sans-serif" }}>
      {initials}
    </div>
  );
}

// ── Column 1: Role list ──────────────────────────────────────────────────────
function RoleListColumn({ selected, onSelect }: { selected: Role | null; onSelect: (r: Role) => void }) {
  const [search, setSearch] = useState("");
  const filtered = ROLES.filter(r => r.label.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full border-r border-border" style={{ width: 260, minWidth: 260 }}>
      <div className="px-4 py-3 border-b border-border">
        <p className="text-xs font-bold uppercase tracking-widest mb-2.5" style={{ color: "#C6A34E" }}>Perfis de acesso</p>
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Buscar perfil..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1"
            style={{ "--tw-ring-color": "#C6A34E55" } as React.CSSProperties}
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {filtered.map(role => {
          const userCount = (ROLE_USERS[role.id] || []).length;
          const isActive = selected?.id === role.id;
          return (
            <button
              key={role.id}
              onClick={() => onSelect(role)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left transition-all hover:bg-secondary/50 relative group"
              style={isActive ? { background: "rgba(198,163,78,0.08)", borderLeft: "3px solid #C6A34E" } : { borderLeft: "3px solid transparent" }}
            >
              {/* Icon */}
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl"
                style={{ background: role.iconBg }}>
                {role.icon}
              </div>
              {/* Text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-foreground truncate" style={isActive ? { color: "#C6A34E" } : {}}>{role.label}</span>
                  {role.id === "controlador" && (
                    <span className="text-xs px-1 py-0.5 rounded font-bold" style={{ background: "rgba(198,163,78,0.2)", color: "#C6A34E", fontSize: "9px" }}>ADMIN</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">{userCount} {userCount === 1 ? "usuário" : "usuários"}</p>
              </div>
              {/* Arrow */}
              <ChevronRight size={14} className="shrink-0 text-muted-foreground transition-transform" style={isActive ? { color: "#C6A34E", transform: "translateX(2px)" } : {}} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Column 2: Role detail ────────────────────────────────────────────────────
function RoleDetailColumn({
  role, selectedUser, onSelectUser
}: {
  role: Role;
  selectedUser: string | null;
  onSelectUser: (id: string | null) => void;
}) {
  const users = ROLE_USERS[role.id] || [];
  const acesso = ACESSO_LABEL[role.acesso];

  return (
    <div className="flex flex-col h-full border-r border-border" style={{ width: 340, minWidth: 340 }}>
      {/* Role header */}
      <div className="px-5 py-4 border-b border-border" style={{ background: `${role.iconBg}` }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-3xl"
            style={{ background: `${role.iconColor}22`, border: `1.5px solid ${role.iconColor}44` }}>
            {role.icon}
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground" style={{ fontFamily: "Montserrat, sans-serif" }}>{role.label}</h2>
            <p className="text-xs text-muted-foreground">{role.subtitle}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: acesso.bg, color: acesso.color }}>
          <ShieldCheck size={11} /> {acesso.label}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Description */}
        <div className="px-5 py-4 border-b border-border">
          <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#C6A34E" }}>Sobre este perfil</p>
          <p className="text-sm text-muted-foreground leading-relaxed">{role.description}</p>
          {role.warning && (
            <div className="mt-3 flex items-start gap-2 p-3 rounded-lg" style={{ background: "rgba(198,163,78,0.08)", border: "1px solid rgba(198,163,78,0.2)" }}>
              <Info size={13} className="shrink-0 mt-0.5" style={{ color: "#C6A34E" }} />
              <p className="text-xs" style={{ color: "#C6A34E" }}>{role.warning}</p>
            </div>
          )}
        </div>

        {/* Capabilities */}
        <div className="px-5 py-4 border-b border-border">
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#C6A34E" }}>Permissões</p>
          <div className="space-y-2">
            {role.caps.map((cap, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: `${role.iconColor}20` }}>
                  <Check size={10} style={{ color: role.iconColor }} />
                </div>
                <span className="text-xs text-foreground">{cap}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Users with this role */}
        <div className="px-5 py-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#C6A34E" }}>
              Usuários ({users.length})
            </p>
            <button className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors"
              style={{ background: `${role.iconColor}15`, color: role.iconColor }}>
              <Plus size={11} /> Atribuir
            </button>
          </div>

          {users.length === 0 ? (
            <div className="py-6 text-center rounded-xl border border-dashed border-border">
              <Users size={24} className="mx-auto mb-2 opacity-30 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Nenhum usuário com este perfil</p>
            </div>
          ) : (
            <div className="space-y-1">
              {users.map(u => (
                <button
                  key={u.id}
                  onClick={() => onSelectUser(selectedUser === u.id ? null : u.id)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all hover:bg-secondary/50 group"
                  style={selectedUser === u.id
                    ? { background: `${role.iconColor}12`, border: `1px solid ${role.iconColor}33` }
                    : { border: "1px solid transparent" }}
                >
                  <Avatar initials={u.avatar} color={role.iconColor} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{u.nome}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  </div>
                  <ChevronRight size={13} className="shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    style={selectedUser === u.id ? { opacity: 1, color: role.iconColor } : {}} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Column 3: User actions ───────────────────────────────────────────────────
function UserActionsColumn({ role, userId }: { role: Role; userId: string }) {
  const users = ROLE_USERS[role.id] || [];
  const user = users.find(u => u.id === userId);
  if (!user) return null;

  return (
    <div className="flex flex-col h-full" style={{ minWidth: 280 }}>
      <div className="px-5 py-4 border-b border-border">
        <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#C6A34E" }}>Gerenciar acesso</p>
        <div className="flex items-center gap-2.5 mt-3">
          <Avatar initials={user.avatar} color={role.iconColor} />
          <div>
            <p className="text-sm font-semibold text-foreground">{user.nome}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {/* Current role badge */}
        <div className="rounded-xl p-3" style={{ background: `${role.iconColor}0e`, border: `1px solid ${role.iconColor}22` }}>
          <p className="text-xs text-muted-foreground mb-1">Perfil atual</p>
          <div className="flex items-center gap-2">
            <span className="text-lg">{role.icon}</span>
            <div>
              <p className="text-sm font-bold text-foreground">{role.label}</p>
              <p className="text-xs text-muted-foreground">{role.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#C6A34E" }}>Ações</p>

          <button className="w-full flex items-center gap-3 px-3 py-3 rounded-xl border border-border hover:bg-secondary/50 transition-colors text-left group">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(59,130,246,0.12)" }}>
              <Pencil size={14} style={{ color: "#3b82f6" }} />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Editar perfil</p>
              <p className="text-xs text-muted-foreground">Modificar dados do usuário</p>
            </div>
          </button>

          <button className="w-full flex items-center gap-3 px-3 py-3 rounded-xl border border-border hover:bg-secondary/50 transition-colors text-left group">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(198,163,78,0.12)" }}>
              <Plus size={14} style={{ color: "#C6A34E" }} />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Atribuir outro perfil</p>
              <p className="text-xs text-muted-foreground">Adicionar acesso extra ao usuário</p>
            </div>
          </button>

          <button className="w-full flex items-center gap-3 px-3 py-3 rounded-xl border border-border hover:bg-red-500/5 transition-colors text-left group">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(239,68,68,0.12)" }}>
              <X size={14} style={{ color: "#ef4444" }} />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Revogar perfil</p>
              <p className="text-xs text-muted-foreground">Remover este acesso do usuário</p>
            </div>
          </button>
        </div>

        {/* Other roles this user has */}
        {(() => {
          const otherRoles = ROLES.filter(r =>
            r.id !== role.id &&
            (ROLE_USERS[r.id] || []).some(u => u.id === userId)
          );
          if (otherRoles.length === 0) return null;
          return (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#C6A34E" }}>Outros perfis deste usuário</p>
              <div className="space-y-1.5">
                {otherRoles.map(r => (
                  <div key={r.id} className="flex items-center gap-2.5 px-3 py-2 rounded-xl"
                    style={{ background: `${r.iconColor}0a`, border: `1px solid ${r.iconColor}22` }}>
                    <span className="text-lg">{r.icon}</span>
                    <div>
                      <p className="text-xs font-semibold text-foreground">{r.label}</p>
                      <p className="text-xs text-muted-foreground">{r.subtitle}</p>
                    </div>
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

// ── Main ─────────────────────────────────────────────────────────────────────
export default function SegurancaPage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);

  const handleSelectRole = (role: Role) => {
    setSelectedRole(role);
    setSelectedUser(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="px-8 py-6 border-b border-border shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck size={18} style={{ color: "#C6A34E" }} />
              <h1 className="text-2xl font-bold tracking-wide" style={{ fontFamily: "Montserrat, sans-serif" }}>
                IAM — GESTÃO DE ACESSO
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Gerencie perfis, permissões e vínculos de acesso dos usuários do projeto
            </p>
          </div>
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: "#C6A34E", color: "#0B0D12" }}>
            <Plus size={15} /> Novo perfil
          </button>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 mt-4 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">IAM</span>
          {selectedRole && (
            <>
              <ChevronRight size={12} />
              <span className="font-medium" style={{ color: "#C6A34E" }}>{selectedRole.label}</span>
            </>
          )}
          {selectedUser && selectedRole && (
            <>
              <ChevronRight size={12} />
              <span className="font-medium" style={{ color: "#C6A34E" }}>
                {(ROLE_USERS[selectedRole.id] || []).find(u => u.id === selectedUser)?.nome}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Column navigator */}
      <div className="flex flex-1 overflow-hidden" style={{ background: "hsl(var(--background))" }}>

        {/* Col 1 – Roles */}
        <RoleListColumn selected={selectedRole} onSelect={handleSelectRole} />

        {/* Col 2 – Role detail */}
        {selectedRole ? (
          <RoleDetailColumn role={selectedRole} selectedUser={selectedUser} onSelectUser={setSelectedUser} />
        ) : (
          <div className="flex-1 flex items-center justify-center border-r border-border">
            <div className="text-center px-8 max-w-xs">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: "rgba(198,163,78,0.08)", border: "1px solid rgba(198,163,78,0.15)" }}>
                <ShieldCheck size={28} style={{ color: "#C6A34E", opacity: 0.6 }} />
              </div>
              <p className="text-sm font-semibold text-foreground mb-1">Selecione um perfil</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Escolha um perfil na coluna à esquerda para visualizar permissões e usuários vinculados.
              </p>
            </div>
          </div>
        )}

        {/* Col 3 – User actions */}
        {selectedRole && selectedUser ? (
          <UserActionsColumn role={selectedRole} userId={selectedUser} />
        ) : selectedRole ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center px-8 max-w-xs">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px dashed hsl(var(--border))" }}>
                <Users size={24} className="opacity-30 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold text-foreground mb-1">Selecione um usuário</p>
              <p className="text-xs text-muted-foreground">
                Clique em um usuário na lista do perfil para gerenciar o acesso.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
