"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import LogoMark from "./LogoMark";
import LanguageSwitcher from "./LanguageSwitcher";

/**
 * Sticky glass nav: contour mark, section links, theme toggle.
 * On scroll >8px the bar gains a hairline + stronger surface so content
 * never collides with it.
 */
export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-line bg-paper/80 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          aria-label="AshevilleRE home"
        >
          <LogoMark className="h-7 w-7 shrink-0 transition-transform duration-300 group-hover:rotate-6" />
          <span className="font-display text-lg font-medium tracking-tight text-ink">
            Asheville<span className="text-contour">RE</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          <Link
            href="/neighborhoods"
            className="text-sm text-secondary transition-colors hover:text-ink"
          >
            Neighborhoods
          </Link>
          <Link
            href="/guides"
            className="text-sm text-secondary transition-colors hover:text-ink"
          >
            Guides
          </Link>
          <Link
            href="/directory"
            className="text-sm text-secondary transition-colors hover:text-ink"
          >
            Directory
          </Link>
          <Link
            href="/blog"
            className="text-sm text-secondary transition-colors hover:text-ink"
          >
            Field notes
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link
            href="/#lookup"
            className="hidden rounded-full bg-brand px-4 py-2 text-sm font-medium text-card transition-colors duration-200 hover:bg-brand-hover sm:block"
          >
            Look up an address
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink md:hidden"
          >
            <span aria-hidden="true" className="font-mono text-sm">
              {open ? "×" : "≡"}
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-line bg-paper px-6 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-3">
            {[
              ["/neighborhoods", "Neighborhoods"],
              ["/guides", "Guides"],
              ["/directory", "Directory"],
              ["/blog", "Field notes"],
              ["/#lookup", "Look up an address"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block text-sm text-secondary transition-colors hover:text-ink"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
