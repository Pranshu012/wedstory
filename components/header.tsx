"use client";
import { useState, useRef, useEffect } from "react";
import { Menu, X, ChevronDown, FolderHeart, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./ornament";
import { catalogue } from "@/lib/catalogue";
export function Header() {
  const [menu, setMenu] = useState(false),
    [explore, setExplore] = useState(false);
  const ref = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    explorer = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  function close() {
    setMenu(false);
    setExplore(false);
  }
  useEffect(() => {
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  return (
    <header
      ref={ref}
      className="sitehead"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (explore) {
            setExplore(false);
            explorer.current?.focus();
          } else {
            close();
            toggle.current?.focus();
          }
        }
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) close();
      }}
    >
      <div className="wrap headrow">
        <Logo />
        <button
          ref={toggle}
          className="menuToggle icon"
          onClick={() => {
            close();
            setMenu(!menu);
          }}
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          aria-controls="main-nav"
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" aria-label="Main" className={menu ? "isOpen" : ""}>
          <div className="explore">
            <button
              ref={explorer}
              aria-expanded={explore}
              onClick={() => setExplore(!explore)}
            >
              Explore <ChevronDown size={14} />
            </button>
            {explore && (
              <div className="exploreMenu">
                <Link href="/templates">
                  All wedding websites <ArrowUpRight size={16} />
                </Link>
                {catalogue
                  .filter((d) => d.featured)
                  .slice(0, 3)
                  .map((d) => (
                    <Link href={"/templates/" + d.slug} key={d.id}>
                      {d.name}
                    </Link>
                  ))}
              </div>
            )}
          </div>
          {["Collections", "How it works", "Pricing"].map((n) => {
            const href = "/" + n.toLowerCase().replaceAll(" ", "-");
            return (
              <Link
                aria-current={href === path ? "page" : undefined}
                href={href}
                key={n}
              >
                {n}
              </Link>
            );
          })}
          <Link className="projects" href="/dashboard">
            <FolderHeart size={19} strokeWidth={1.55} />
            My Projects
          </Link>
          <Link className="btn small" href="/templates">
            Explore invitations <ArrowUpRight size={17} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
