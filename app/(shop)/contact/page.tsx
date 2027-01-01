import { brand } from "@/lib/brand";
import { Intro, FAQ } from "@/components/sections";
import Link from "next/link";
import { seo } from "@/lib/seo";
export const metadata = seo(
  "Help & contact",
  "Get help with saving drafts, previewing invitations, adding photographs and availability.",
  "/contact",
);
export default function Page() {
  return (
    <>
      <Intro
        title="How can we help?"
        sub="A few answers to help you get started."
      />
      <div className="wrap section noTop">
        <FAQ
          items={[
            [
              "Where is my draft?",
              "Open My Projects in the same browser and device. Private browsing and clearing site data can remove drafts. Keep a separate copy of your text and photos.",
            ],
            [
              "How can I try a design?",
              "Choose Live preview on a design, then open the invitation. Choose Personalise to add your details.",
            ],
            [
              "Why won’t my photo upload?",
              "Choose a JPEG, WebP or PNG up to 2 MB. You can keep up to six gallery photos per invitation.",
            ],
            [
              "Can I send the invitation to my guests?",
              "Choose Make it yours after previewing your details. Publish to get a guest link for WhatsApp or other apps. Demo mode shares only a fictional wedding. Never send your editing or preview address.",
            ],
            [
              "How do I contact the studio?",
              brand.email
                ? "Use the email link below."
                : "For help with activation, leave your name and number at checkout. The studio will contact you before payment. Keep your order reference handy.",
            ],
          ]}
        />
        <div className="actions justify-center mt-10">
          {brand.email && (
            <a className="link" href={"mailto:" + brand.email}>
              {brand.email}
            </a>
          )}
          <Link className="btn" href="/dashboard">
            My Projects
          </Link>
        </div>
      </div>
    </>
  );
}
