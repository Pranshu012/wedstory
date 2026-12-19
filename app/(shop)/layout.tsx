import Link from "next/link";
import { Header } from "@/components/header";
import { Logo } from "@/components/ornament";
import { brand } from "@/lib/brand";
export default function Shop({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <footer>
        <div className="wrap">
          <div className="footerTop">
            <div>
              <Logo />
              <p>Digital invitations for Indian weddings.</p>
            </div>
            <div>
              <Link href="/templates">Invitations</Link>
              <Link href="/collections">Collections</Link>
              <Link href="/pricing">Pricing</Link>
            </div>
            <div>
              <Link href="/about">About {brand.name}</Link>
              <Link href="/how-it-works">How it works</Link>
              <Link href="/dashboard">My Projects</Link>
            </div>
            <div>
              <Link href="/contact">Help & contact</Link>
              {brand.email && (
                <a href={"mailto:" + brand.email}>{brand.email}</a>
              )}
              {brand.social.map((s) => (
                <a key={s.href} href={s.href}>
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          <div className="footerBase">
            <span>© {brand.name}</span>
            <span>Privacy & terms · Coming before launch</span>
          </div>
        </div>
      </footer>
    </>
  );
}
