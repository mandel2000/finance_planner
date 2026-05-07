"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Target,
  RefreshCw,
  BarChart3,
  Wallet,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggleBoundary } from "./ThemeToggleBoundary";

export function Sidebar() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const router = useRouter();
  const currentLocale = useLocale();

  const navItems = [
    { href: "/", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/transactions", label: t("transactions"), icon: ArrowLeftRight },
    { href: "/accounts", label: "Accounts", icon: Wallet },
    { href: "/budget", label: t("budget"), icon: PiggyBank },
    { href: "/goals", label: t("goals"), icon: Target },
    { href: "/subscriptions", label: t("subscriptions"), icon: RefreshCw },
    { href: "/reports", label: t("reports"), icon: BarChart3 },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  function switchLocale(newLocale: string) {
    router.replace(pathname, { locale: newLocale });
  }

  return (
    <aside className="w-60 shrink-0 border-r border-border bg-card flex flex-col">
      <div className="p-6 border-b border-border">
        <h1 className="text-lg font-bold text-foreground">{t("appName")}</h1>
        <p className="text-xs text-muted-foreground mt-0.5">{t("appTagline")}</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              pathname === href
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-border space-y-3">
        <div className="flex gap-1">
          {routing.locales.map((locale) => (
            <button
              key={locale}
              onClick={() => switchLocale(locale)}
              className={cn(
                "flex-1 py-1.5 text-xs font-medium rounded-md transition-colors uppercase",
                locale === currentLocale
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              {locale}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-center">
          <ThemeToggleBoundary />
        </div>
      </div>
    </aside>
  );
}
