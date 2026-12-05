import { notFound } from "next/navigation";

/** Any unknown address under a language goes to the not-found page. */
export default function CatchAll() {
  notFound();
}
