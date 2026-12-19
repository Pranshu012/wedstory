import Link from "next/link";
export default function Missing() {
  return (
    <main className="intro">
      <h1>Page unavailable</h1>
      <Link className="btn" href="/templates">
        Discover invitations
      </Link>
    </main>
  );
}
