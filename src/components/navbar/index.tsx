"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, XIcon } from "lucide-react";
import type { Route } from "next";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { Logo } from "./logo";
import { TextTicker } from "./text-ticker";
import { LangButton } from "./usermenu/lang-button";
import { UserMenu } from "./usermenu/user-menu";

export function Navbar({ bannerItems = [] }: { bannerItems?: string[] }) {
  const [atTop, setAtTop] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [hideNavbar, setHideNavbar] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const t = useTranslations("navigation");
  const locale = useLocale();

  const MENU_ITEMS = [
    { label: t("home"), href: "/" },
    { label: t("bolid"), href: "/bolid" },
    { label: t("about"), href: "/about" },
    { label: t("recruitment"), href: "/joinus" },
    { label: t("partners"), href: "/partners" },
    { label: t("contact"), href: "/contact" },
  ] as const;

  const pathname = usePathname();
  const isHome = pathname === "/pl" || pathname === "/en" || pathname === "/";
  const pageLabel = function () {
    const path = pathname.slice(3);
    if (path === "") {
      return MENU_ITEMS[0].label;
    }
    const menuItem = MENU_ITEMS.slice(1).find((item) =>
      path.startsWith(item.href),
    );
    return menuItem?.label;
  };

  useEffect(() => {
    const handleScroll = () => {
      const position = window.scrollY;
      setAtTop(position === 0);
      setHideNavbar(position > lastScrollY && position > 100);
      setLastScrollY(position);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [lastScrollY]);

  return (
    <>
      {bannerItems.length > 0 && <TextTicker items={bannerItems} />}
      <div
        className={cn(
          "fixed z-50 flex w-full flex-col",
          bannerItems.length > 0 ? "top-[39px]" : "top-0",
        )}
      >
        {/* DRAFT (December 2026): on desktop the ☰ menu gives way to tabs, logo top-left. The bar is 60 px
            high (border included) and the logo, the tabs' text and the icons sit on its middle line. */}
        <header
          className={cn(
            "hidden h-15 w-full transition-all duration-500 lg:block",
            !isHome || !atTop
              ? "bg-background border-b border-[#2b2323]"
              : "border-b border-transparent",
            hideNavbar ? "-translate-y-full" : "translate-y-0",
          )}
        >
          <div className="flex h-full items-center gap-10 px-10 xl:px-20">
            <div className="flex w-32 shrink-0 items-center">
              <Logo />
            </div>
            <nav className="flex h-full flex-1 gap-8 xl:gap-10">
              {MENU_ITEMS.slice(1).map((item) => {
                const active = pathname.slice(3).startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href as Route}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "nav-tab font-monument-extended relative flex h-full items-center text-xs uppercase xl:text-sm",
                      active
                        ? "text-white"
                        : "text-grey-light hover:text-white focus-visible:text-white",
                    )}
                  >
                    {item.label}
                    {/* a crimson bar with 45° ends, like the speed stripes: drawn on hover, always on the
                        open page's tab (globals.css, .nav-tab) */}
                    <span
                      aria-hidden="true"
                      className="nav-tab-bar absolute inset-x-0 bottom-0 h-1 [clip-path:polygon(4px_0,100%_0,calc(100%_-_4px)_100%,0_100%)]"
                    />
                  </Link>
                );
              })}
            </nav>
            <div className="hidden xl:block">
              <UserMenu />
            </div>
            <div className="xl:hidden">
              <LangButton lang={locale} />
            </div>
          </div>
        </header>
        <header
          className={cn(
            "w-full py-4 transition-all duration-500 lg:hidden",
            "bg-gradient-to-b from-black/60 to-transparent",
            !isHome || !atTop ? "backdrop-blur-[18px]" : "backdrop-blur-0",
            hideNavbar ? "-translate-y-full" : "translate-y-0",
          )}
        >
          <div className="mx-auto px-4 sm:px-2 md:px-10 xl:px-20">
            <div className="grid grid-cols-2 items-center gap-4 md:grid-cols-3">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    setMenuOpen((v) => !v);
                  }}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm hover:bg-white/10"
                >
                  <Menu className="m-1 h-6 w-6 text-white" />
                </button>
                <h2 className="font-monument-extended text-base text-white">
                  {pageLabel()}
                </h2>
              </div>
              <div className="flex items-center justify-end md:justify-center">
                <div className="w-32">
                  <Logo />
                </div>
              </div>
              <div className="hidden items-center justify-end md:flex">
                <UserMenu />
              </div>
            </div>
          </div>
        </header>
        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xl"
              onClick={() => {
                setMenuOpen(false);
              }}
            >
              <motion.nav
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.08,
                      delayChildren: 0.1,
                    },
                  },
                }}
                className="container mx-auto flex h-full flex-col items-start justify-center gap-6 text-white"
                onClick={(event) => {
                  event.stopPropagation();
                }}
              >
                <div className="absolute inset-x-0 top-15 z-[80] container mx-auto flex items-center justify-between">
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    className=" "
                  >
                    <button
                      onClick={() => {
                        setMenuOpen((v) => !v);
                      }}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm hover:bg-white/10"
                    >
                      <XIcon className="m-1 h-6 w-6 text-white" />
                    </button>
                  </motion.div>
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    className=""
                  >
                    <div className="w-32">
                      <Logo />
                    </div>
                  </motion.div>
                </div>
                {MENU_ITEMS.map((item) => (
                  <motion.div
                    key={item.href}
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                  >
                    <Link
                      href={item.href as Route}
                      onClick={() => {
                        setMenuOpen(false);
                      }}
                      className="hover:text-crimson font-monument-extended text-2xl font-black tracking-widest md:text-3xl md:tracking-[4px] xl:text-5xl xl:tracking-[10px]"
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </motion.nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </>
  );
}
