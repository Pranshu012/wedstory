"use client";
import { useState, useRef, useEffect } from "react";
import { Menu, X, ChevronDown, FolderHeart, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./ornament";
import Image from "./site-image";
import { cinematic } from "@/lib/catalogue";
import { preloadInvitation } from "./invitation/preload";
export function Header() {
  const [menu, setMenu] = useState(false),
    [explore, setExplore] = useState(false);
  const ref = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    explorer = useRef<HTMLButtonElement>(null);
  const path = usePathname().replace(/\/$/, "");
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
        <Link className="mobileProjects" href="/dashboard">
          <FolderHeart size={18} />
          My Projects
        </Link>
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
              aria-current={path.startsWith("/templates") ? "page" : undefined}
              aria-expanded={explore}
              onClick={() => setExplore(!explore)}
            >
              Explore <ChevronDown size={14} />
            </button>
            {explore && (
              <div className="exploreMenu">
                <Link href="/templates">
                  All invitations <ArrowUpRight size={16} />
                </Link>
                {cinematic.map((d) => (
                  <Link
                    href={"/templates/" + d.slug}
                    key={d.id}
                    onPointerEnter={() => preloadInvitation(d)}
                    onFocus={() => preloadInvitation(d)}
                    onTouchStart={() => preloadInvitation(d)}
                  >
                    <Image
                      src={d.listing?.image ?? d.swatch ?? d.thumbnail}
                      width={44}
                      height={44}
                      alt=""
                    />
                    <span>
                      {d.name}
                      <small>{d.collections[0]}</small>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link
            aria-current={path === "/how-it-works" ? "page" : undefined}
            href="/how-it-works"
          >
            How it works
          </Link>
          <Link href="/partners">Partners</Link>
          <Link
            className="projects"
            aria-current={path === "/dashboard" ? "page" : undefined}
            href="/dashboard"
          >
            <FolderHeart size={19} strokeWidth={1.55} />
            My Projects
          </Link>
          <Link className="btn small" href="/start">
            Create invitation <ArrowUpRight size={17} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
