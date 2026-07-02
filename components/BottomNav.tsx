"use client";

import Link from "next/link";
import { BookOpen, Home, Info, LineChart } from "lucide-react";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "今日", icon: Home },
  { href: "/trends", label: "趋势", icon: LineChart },
  { href: "/acupoints", label: "穴位", icon: BookOpen },
  { href: "/about", label: "说明", icon: Info },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav" aria-label="手机底部导航">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link className={active ? "active" : ""} href={item.href} key={item.href}>
            <Icon size={20} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
