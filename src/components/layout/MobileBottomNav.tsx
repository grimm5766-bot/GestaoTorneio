import Link from "next/link";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/times", label: "Times" },
  { href: "/admin/partidas", label: "Partidas" },
  { href: "/admin/classificacao", label: "Classif." },
  { href: "/ao-vivo", label: "Ao Vivo" },
];

export function MobileBottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-brand-blue/10 bg-app-card px-2 py-2 md:hidden dark:border-white/10">
      <ul className="grid grid-cols-5 gap-1">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="block rounded-md px-2 py-2 text-center text-xs font-semibold text-brand-blue dark:text-brand-ice">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
