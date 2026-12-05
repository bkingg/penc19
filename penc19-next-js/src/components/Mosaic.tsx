import { medal } from "@/lib/mosaic";

/** A decorative mosaic medallion behind a coloured panel (the parent needs class "has-mz"). */
export default function Mosaic({ cols, grout, seed, className }: { cols: string[]; grout: string; seed: number; className: string }) {
  return <div className={`mz ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: medal(cols, grout, seed) }} />;
}
