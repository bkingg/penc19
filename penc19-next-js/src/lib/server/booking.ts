import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { writeClient } from "@/sanity/client";

/**
 * Documents holding visitors' personal data get an ID with a "." in it.
 * Sanity never serves those without a token, even if the dataset is public.
 */
export const privateId = (type: string) => `inbox.${type}.${randomUUID()}`;

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function reference(prefix: string, ymd?: string) {
  const bytes = randomBytes(4);
  const code = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  const day = ymd ? `${ymd.slice(5, 7)}${ymd.slice(8, 10)}-` : "";
  return `${prefix}-${day}${code}`;
}

export class CapacityError extends Error {}

type Capacity = { _id: string; _rev: string; capacity?: number; reserved?: number };

/** Event places are counted in a separate document, so editing an event in the Studio can't reset the count. */
export const eventCounterId = (eventId: string) => `eventCounter-${eventId}`;

/**
 * Reserve `people` places and create the request document in one transaction.
 * The capacity comes from `targetId`; the running count lives on `counterId`
 * (the slot itself, or an event's counter document). The transaction only
 * succeeds if the count has not changed since we read it, so two visitors can
 * never take the same last place.
 */
export async function reserveAndCreate<T extends Record<string, unknown>>(opts: {
  targetId: string;
  counterId?: string;
  people: number;
  /** Return an error code if the target can't take requests (closed, past…). */
  check: (target: Capacity & Record<string, unknown>) => string | null;
  /** Build the request document from the slot/event just read. */
  doc: (target: Capacity & Record<string, unknown>) => T & { _id: string; _type: string };
  /** Events without a capacity accept any number. */
  unlimitedWithoutCapacity?: boolean;
}) {
  const sanity = writeClient();
  const counterId = opts.counterId ?? opts.targetId;
  for (let attempt = 0; attempt < 4; attempt++) {
    const target = await sanity.getDocument<Capacity & Record<string, unknown>>(opts.targetId);
    if (!target) return { error: "not_found" as const };
    const problem = opts.check(target);
    if (problem) return { error: problem };

    let counter: Capacity | undefined = target;
    if (counterId !== opts.targetId) {
      await sanity.createIfNotExists({ _id: counterId, _type: "capacityCounter", target: { _type: "reference", _ref: opts.targetId, _weak: true }, reserved: 0 });
      counter = await sanity.getDocument<Capacity>(counterId);
      if (!counter) return { error: "busy" as const };
    }
    const rev = counter._rev;
    const reserved = counter.reserved ?? 0;
    if (typeof target.capacity === "number") {
      if (reserved + opts.people > target.capacity) return { error: "full" as const };
    } else if (!opts.unlimitedWithoutCapacity) {
      return { error: "full" as const };
    }
    try {
      await sanity
        .transaction()
        .create(opts.doc(target))
        .patch(counterId, (p) => p.ifRevisionId(rev).setIfMissing({ reserved: 0 }).inc({ reserved: opts.people }))
        .commit({ visibility: "sync" });
      return { error: null };
    } catch (err) {
      // 409: someone else changed the count in between. Read again and retry.
      const status = (err as { statusCode?: number }).statusCode;
      if (status !== 409) throw err;
    }
  }
  return { error: "busy" as const };
}

/** Give places back when a request is declined or cancelled. */
export async function releasePlaces(counterId: string, people: number) {
  const sanity = writeClient();
  const counter = await sanity.getDocument<Capacity>(counterId);
  if (!counter) return;
  const dec = Math.min(people, counter.reserved ?? 0);
  if (dec > 0) await sanity.patch(counterId).dec({ reserved: dec }).commit();
}
