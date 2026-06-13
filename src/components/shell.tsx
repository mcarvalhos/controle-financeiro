import Link from "next/link";
import { BarChart3, CreditCard, FileDown, FolderTree, Home, Landmark, ListChecks, Receipt, Repeat, Settings } from "lucide-react";

const items = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/lancamentos", label: "Lancamentos", icon: Receipt },
  { href: "/receitas", label: "Receitas", icon: ListChecks },
  { href: "/despesas", label: "Despesas", icon: ListChecks },
  { href: "/contas-a-pagar", label: "A pagar", icon: Repeat },
  { href: "/contas-a-receber", label: "A receber", icon: Repeat },
  { href: "/categorias", label: "Categorias", icon: FolderTree },
  { href: "/contas", label: "Contas", icon: Landmark },
  { href: "/cartoes", label: "Cartoes", icon: CreditCard },
  { href: "/parcelas", label: "Parcelas", icon: Repeat },
  { href: "/relatorios", label: "Relatorios", icon: BarChart3 },
  { href: "/importacao-exportacao", label: "Importar/Exportar", icon: FileDown },
  { href: "/configuracoes", label: "Configuracoes", icon: Settings }
];

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="border-b bg-white lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="px-5 py-4">
          <div className="text-lg font-semibold">Financeiro Sheets</div>
          <div className="text-xs text-muted-foreground">MVP com Google Sheets</div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex min-w-max items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="p-4 sm:p-6">{children}</main>
    </div>
  );
}
