import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from "firebase/firestore/lite";
import { todayUtc } from "@/lib/content/schedule";
import { slugify, uniqueSlug } from "@/lib/content/slug";
import type { AdventureSuggestion, StoredImage, Trip } from "@/lib/content/types";
import { firestore } from "./app";
import { collections } from "./config";
import { stripUndefined, toSuggestion } from "./mappers";
import { blankTrip, type TripDraft } from "./trips";

/**
 * The queue of ideas people have sent in (ТЗ v4, §3.4).
 *
 * Reading and moderating only. Nothing here creates a suggestion: those are
 * written by the Worker, which checks Turnstile first and talks to Firestore
 * through a service account, because a collection a browser could write to is
 * a collection anyone can fill with rubbish.
 *
 * `firestore.rules` gives the whole collection to the owner alone. It holds
 * email addresses and people's accounts of themselves, and unlike a trip there
 * is no version of it a visitor is meant to see.
 */

export async function listSuggestions(): Promise<AdventureSuggestion[]> {
  const snapshot = await getDocs(
    collection(firestore(), collections.adventureSuggestions),
  );
  return snapshot.docs
    .map((d) => toSuggestion(d.id, d.data()))
    // Newest first: this is a queue, and the thing that came in this morning
    // is the thing the owner is looking for.
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Moving an idea along, and the owner's note to himself. */
export async function patchSuggestion(
  id: string,
  patch: Partial<Pick<AdventureSuggestion, "status" | "adminNote" | "tripId">>,
): Promise<void> {
  await setDoc(
    doc(firestore(), collections.adventureSuggestions, id),
    stripUndefined({ ...patch, updatedAt: new Date().toISOString() }),
    { merge: true },
  );
}

export async function deleteSuggestion(id: string): Promise<void> {
  await deleteDoc(doc(firestore(), collections.adventureSuggestions, id));
}

/**
 * The photographs attached to an idea, as the gallery of the trip made from
 * it.
 *
 * They were being lost. Somebody sent an idea with a photograph, the owner
 * approved it, and the trip appeared in the panel with an empty first screen
 * — and nobody could fill it, because the only copy of that photograph had
 * been in the author's phone and was now in a folder the trip never looked
 * at. Carrying them across is most of the value of the idea form: a trip
 * cannot be published without three photographs, and these are the ones that
 * made the owner say yes.
 *
 * The file is not copied in Storage, it is pointed at. Copying would mean
 * reading the bytes back into the browser, and a download URL answers
 * `<img src>` but not `fetch` — the bucket allows no cross-origin reads — so
 * a copy would need the bucket's CORS configured by hand. Pointing needs
 * nothing: the file is already in the same bucket, `storage.rules` lets
 * anyone read a file by its address, and the owner may delete it like any
 * other. It is the same thing duplicating a trip does with its gallery.
 *
 * Sizes are measured rather than assumed, because the page reserves the
 * photograph's shape before it loads, and a wrong shape is a jumping layout.
 * Measuring needs no permission — `naturalWidth` is readable on any image the
 * browser has drawn.
 *
 * Only our own uploads are taken. Before 24.11.2026 the form asked for links,
 * and those point at other people's sites: putting one on a trip page would
 * hotlink a stranger's file and break when they move it.
 */
const STORAGE_URL = /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[^/]+\/o\/(.+?)\?/;

/** Something plausible for an image that never loaded; nothing will show. */
const UNKNOWN_SIZE = { width: 1600, height: 1200 };

function measure(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const image = new globalThis.Image();
    let answered = false;
    const answer = (width: number, height: number) => {
      if (answered) return;
      answered = true;
      resolve({ width: width || UNKNOWN_SIZE.width, height: height || UNKNOWN_SIZE.height });
    };
    image.onload = () => answer(image.naturalWidth, image.naturalHeight);
    image.onerror = () => answer(0, 0);
    // A photograph that will not load must not hold up the approval.
    setTimeout(() => answer(0, 0), 8000);
    image.src = url;
  });
}

export async function galleryFromSuggestion(
  suggestion: Pick<AdventureSuggestion, "photoLinks">,
): Promise<StoredImage[]> {
  const ours = suggestion.photoLinks
    .map((url) => ({ url, match: STORAGE_URL.exec(url) }))
    .filter((one): one is { url: string; match: RegExpExecArray } => one.match !== null);

  return Promise.all(
    ours.map(async ({ url, match }) => ({
      url,
      ...(await measure(url)),
      storagePath: decodeURIComponent(match[1]),
      // The author described the idea, not the picture. An empty alt is
      // honest and the owner can write one; inventing it here would put the
      // trip's title under every photograph of it.
      alt: { en: "", ru: "" },
    })),
  );
}

/** The first whole number in a free-text answer, if there is one. */
function firstNumber(text: string | undefined): number | undefined {
  const match = /\d+/.exec(text ?? "");
  if (!match) return undefined;
  const value = Number(match[0]);
  return Number.isFinite(value) && value > 0 && value < 1000 ? value : undefined;
}

/**
 * A draft trip built from an idea.
 *
 * Everything the author wrote goes into the language they wrote it in, and the
 * other language is left empty. Translating someone's words into a column they
 * never filled in would be inventing them; since 27.11.2026 the empty half is
 * no longer a reason to refuse publication either — the site prints the
 * language it has (lib/content/fill-locales.ts).
 *
 * Dates are deliberately not guessed. "Late spring" is not a date, and a draft
 * that quietly claims to start today is worse than one that is obviously
 * unfinished.
 *
 * The gallery is handed in rather than read here: the photographs have to be
 * measured in a browser, which takes time, and this function is a pure
 * mapping that the tests can call without one.
 */
export function tripFromSuggestion(
  suggestion: AdventureSuggestion,
  existing: Trip[],
  gallery: StoredImage[] = [],
): TripDraft {
  const locale = suggestion.locale;
  const other = locale === "en" ? "ru" : "en";
  const only = (value: string | undefined) =>
    ({ [locale]: value ?? "", [other]: "" }) as Record<"en" | "ru", string>;
  const onlyLines = (value: string | undefined) =>
    ({
      [locale]: (value ?? "").split("\n").filter((line) => line.trim()),
      [other]: [],
    }) as Record<"en" | "ru", string[]>;

  const taken = existing
    .filter((trip) => trip.interestId === suggestion.interestId)
    .map((trip) => trip.slug);

  const seats = firstNumber(suggestion.groupSize);
  const today = todayUtc();

  return {
    ...blankTrip(suggestion.interestId),
    slug: uniqueSlug(slugify(suggestion.title) || "idea", taken),
    title: only(suggestion.title),
    place: only(suggestion.place),
    // The dates are unknown, but the model needs two: today twice is as
    // plainly a placeholder as it gets, and the form opens on it.
    startDate: today,
    endDate: today,
    totalSeats: seats ?? 0,
    seatsLeft: seats ?? 0,

    // The photographs the author attached: the first screen of the trip, and
    // often the only pictures of it in existence.
    gallery,
    coverIndex: 0,

    // The idea itself is the raw material for "The place", which is the block
    // that answers "what is this and why go".
    placeDetails: suggestion.description.trim()
      ? { paragraphs: onlyLines(suggestion.description) }
      : undefined,
    // Free text by design, so "about $2,000 per person" survives as written.
    price: suggestion.budget?.trim()
      ? { amount: only(suggestion.budget), included: { en: [], ru: [] }, notIncluded: { en: [], ru: [] } }
      : undefined,
    audience: suggestion.audience?.trim()
      ? { items: onlyLines(suggestion.audience) }
      : undefined,

    organizerEmail: suggestion.email,
    suggestionId: suggestion.id,
  };
}
