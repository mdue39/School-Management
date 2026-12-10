"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// "prefixes" lets one link stay highlighted on its sub-pages,
// for example /admit and /students/123 both highlight "Students"
const links = [
  { href: "/", label: "Overview", prefixes: [] as string[] },
  { href: "/students", label: "Students", prefixes: ["/students", "/admit"] },
  { href: "/classes", label: "Classes", prefixes: ["/classes"] },
  { href: "/attendance", label: "Attendance", prefixes: ["/attendance"] },
];

export default function Sidebar() {
  // The current URL path, so we know which link to highlight
  const pathname = usePathname();

  return (
    <aside className="bg-chalk text-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
      <div className="px-5 py-5 md:py-8">
        <p className="font-serif text-xl font-semibold leading-tight">
          School Management
        </p>
        <p className="mt-1 text-xs text-white/60">Administration</p>
      </div>

      {/* A column on large screens, a scrollable row on phones */}
      <nav aria-label="Main" className="flex overflow-x-auto md:block">
        {links.map((link) => {
          const active =
            link.href === "/"
              ? pathname === "/"
              : link.prefixes.some((p) => pathname.startsWith(p));

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`block whitespace-nowrap border-l-4 px-5 py-3 text-sm font-medium transition-colors ${
                active
                  ? "border-pencil bg-chalk-light text-white"
                  : "border-transparent text-white/75 hover:bg-chalk-light hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}