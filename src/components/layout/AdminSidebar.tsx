import Link from "next/link";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/times", label: "Times" },
  { href: "/admin/grupos", label: "Grupos" },
  { href: "/admin/partidas", label: "Partidas" },
  { href: "/admin/classificacao", label: "Classificação" },
  { href: "/admin/destaques", label: "Destaques" },
  { href: "/ao-vivo", label: "Ao Vivo" },
];

export function AdminSidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-brand-blue/10 p-3 md:block dark:border-white/10">
      <nav className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-brand-blue transition hover:bg-brand-blue/10 dark:text-brand-ice dark:hover:bg-white/10"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
