import { Responses } from "./responses";
import "./responses.css";
export const metadata = {
  title: { absolute: "RSVP dashboard" },
  description: "Private wedding responses",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function Page() {
  return <Responses />;
}
