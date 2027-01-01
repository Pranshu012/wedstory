import { seo } from "@/lib/seo";
import { CustomForm } from "@/components/custom-form";
import Image from "@/components/site-image";
import Link from "next/link";
export const metadata = seo(
  "Custom wedding invitation",
  "Commission an exclusive illustrated wedding invitation inspired by your story.",
  "/custom",
  "/art/hands.webp",
);
export default function Custom() {
  return (
    <section className="wrap bfCommission">
      <div>
        <Link className="link" href="/templates">
          ← All invitations
        </Link>
        <div className="bfCanvas">
          <Image
            src="/art/hands.webp"
            alt="A couple holding hands in embroidered wedding attire"
            fill
            sizes="(max-width:800px) 90vw, 42vw"
          />
          <div>
            <div className="eyebrow">Custom design · By quote</div>
            <h1>
              Made only <i>for you.</i>
            </h1>
          </div>
        </div>
        <p>
          Imagine opening the doors of your family home, or watching your first
          meeting unfold in a watercolour scene. We’ll design a new invitation
          around your story, exclusively for your wedding.
        </p>
      </div>
      <CustomForm />
    </section>
  );
}
