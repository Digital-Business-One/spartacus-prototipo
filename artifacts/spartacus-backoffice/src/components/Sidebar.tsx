import {
  Users, Calendar, ClipboardCheck, BarChart2,
  UserCheck, GraduationCap, ShieldCheck,
  ChevronDown, ChevronRight, Briefcase,
  LayoutDashboard, CalendarCheck2, ListTodo,
  Heart, Trash2, Settings,
} from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

interface NavItem {
  label: string;
  path?: string;
  icon?: React.ReactNode;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  {
    label: "Dashboards",
    icon: <LayoutDashboard size={16} />,
    children: [
      { label: "Frequência", path: "/dashboards/frequencia", icon: <CalendarCheck2 size={14} /> },
      { label: "Tarefas",    path: "/dashboards/tarefas",    icon: <ListTodo size={14} /> },
    ],
  },
  {
    label: "Contas",
    icon: <Users size={16} />,
    children: [
      { label: "Onboarding", path: "/contas/onboarding",  icon: <UserCheck size={14} /> },
      { label: "Alunos",     path: "/contas/alunos",      icon: <GraduationCap size={14} /> },
      { label: "Staff",      path: "/contas/staff",       icon: <Briefcase size={14} /> },
      { label: "Apoiadores", path: "/contas/apoiadores",  icon: <Heart size={14} /> },
      { label: "Segurança",  path: "/contas/seguranca",   icon: <ShieldCheck size={14} /> },
      { label: "Lixeira",    path: "/contas/lixeira",     icon: <Trash2 size={14} /> },
    ],
  },
  {
    label: "Calendário",
    path: "/calendario",
    icon: <Calendar size={16} />,
  },
  {
    label: "Avaliação",
    path: "/avaliacao",
    icon: <ClipboardCheck size={16} />,
  },
  {
    label: "Relatórios",
    path: "/relatorios",
    icon: <BarChart2 size={16} />,
  },
];

export default function Sidebar({ currentPath, onNavigate }: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    Dashboards: true,
    Contas: true,
  });

  const toggle = (label: string) => {
    setExpanded(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const isActive = (path?: string) => path && currentPath.startsWith(path);

  return (
    <aside className="w-[160px] min-w-[160px] h-screen flex flex-col border-r border-border"
      style={{ background: "hsl(var(--sidebar))" }}>
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-border">
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
          style={{ background: "#C6A34E", color: "#0B0D12" }}>S</div>
        <span className="font-bold text-sm tracking-wide text-foreground"
          style={{ fontFamily: "Montserrat, sans-serif" }}>SPARTACUS</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3">
        {navItems.map((item) => (
          <div key={item.label}>
            {item.children ? (
              <>
                <button
                  onClick={() => toggle(item.label)}
                  className="w-full flex items-center justify-between px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span style={{ color: "#C6A34E" }}>{item.icon}</span>
                    {item.label}
                  </span>
                  {expanded[item.label]
                    ? <ChevronDown size={12} />
                    : <ChevronRight size={12} />}
                </button>
                {expanded[item.label] && (
                  <div className="pl-2">
                    {item.children.map((child) => (
                      <button
                        key={child.label}
                        onClick={() => child.path && onNavigate(child.path)}
                        className={`w-full flex items-center gap-2 px-4 py-[6px] text-sm rounded-sm mx-1 transition-colors ${
                          isActive(child.path)
                            ? "text-foreground font-medium bg-sidebar-accent"
                            : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
                        }`}
                        style={isActive(child.path) ? { color: "#C6A34E" } : {}}
                      >
                        <span className="opacity-60">{child.icon}</span>
                        <span className="text-xs">{child.label}</span>
                        {isActive(child.path) && (
                          <div className="ml-auto w-1 h-4 rounded-full"
                            style={{ background: "#C6A34E" }} />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => item.path && onNavigate(item.path)}
                className={`w-full flex items-center gap-2 px-4 py-[7px] text-sm transition-colors ${
                  isActive(item.path)
                    ? "text-foreground font-medium"
                    : "text-sidebar-foreground hover:text-foreground"
                }`}
                style={isActive(item.path) ? { color: "#C6A34E" } : {}}
              >
                <span style={{ color: isActive(item.path) ? "#C6A34E" : undefined }}>
                  {item.icon}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider">{item.label}</span>
              </button>
            )}
          </div>
        ))}
      </nav>

      {/* Configurações pinned at bottom */}
      <div className="border-t border-border p-2">
        <button
          onClick={() => onNavigate("/configuracoes")}
          className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-colors ${
            isActive("/configuracoes")
              ? "bg-sidebar-accent font-medium"
              : "text-sidebar-foreground hover:text-foreground hover:bg-sidebar-accent/50"
          }`}
          style={isActive("/configuracoes") ? { color: "#C6A34E" } : {}}>
          <Settings size={15} style={{ color: isActive("/configuracoes") ? "#C6A34E" : undefined }}
            className={isActive("/configuracoes") ? "" : "opacity-60"} />
          <span className="text-xs font-semibold uppercase tracking-wider">Configurações</span>
        </button>
      </div>
    </aside>
  );
}
