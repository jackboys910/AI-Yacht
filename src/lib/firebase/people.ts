import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore/lite";
import type { Localized, Person } from "@/lib/content/types";
import { LocalizedError } from "@/lib/localized-error";
import { firestore } from "./app";
import { collections } from "./config";
import { stripUndefined, toPerson } from "./mappers";
import { translateMissing } from "../translate";

/**
 * The crew directory (§7.4).
 *
 * The point of it is that a skipper who comes on three trips is described
 * once: §7.2 adds people to a trip by picking them from here, so their photo
 * and bio are not retyped per trip — and correcting a typo fixes it in every
 * trip at once.
 */

export type PersonDraft = Omit<Person, "id" | "createdAt" | "updatedAt">;

export function blankPerson(): PersonDraft {
  return {
    name: { en: "", ru: "" },
    role: { en: "", ru: "" },
    bio: { en: "", ru: "" },
  };
}

export async function listPeople(): Promise<Person[]> {
  const snapshot = await getDocs(collection(firestore(), collections.people));
  return snapshot.docs
    .map((d) => toPerson(d.id, d.data()))
    .sort((a, b) => a.name.en.localeCompare(b.name.en, "en"));
}

/** Everything wrong with a draft, in both of the panel's languages (§6 of ТЗ v4). */
export function validatePerson(draft: PersonDraft): Localized<string>[] {
  const problems: Localized<string>[] = [];
  if (!draft.name.en.trim()) {
    problems.push({
      en: "The English name is empty.",
      ru: "Не заполнено имя на английском.",
    });
  }
  // No Russian check: the name is translated on save (plan 6.9).
  return problems;
}

export async function savePerson(
  id: string | null,
  draft: PersonDraft,
): Promise<string> {
  const now = new Date().toISOString();
  const people = collection(firestore(), collections.people);

  // People have no address of their own and names repeat, so the id is
  // generated rather than derived: a trip refers to a person by id, and an id
  // built from a name would break the moment a name is corrected.
  const reference = id ? doc(people, id) : doc(people);

  // The Russian half of what was typed in English (plan 6.9); never a
  // reason for the save to fail.
  const { value: ready } = await translateMissing(draft);

  await setDoc(
    reference,
    stripUndefined({ ...ready, ...(id ? {} : { createdAt: now }), updatedAt: now }),
    { merge: Boolean(id) },
  );

  return reference.id;
}

/** Trips whose crew includes this person. */
export async function tripsWithPerson(personId: string): Promise<string[]> {
  const snapshot = await getDocs(
    query(
      collection(firestore(), collections.trips),
      where("crewPersonIds", "array-contains", personId),
    ),
  );
  return snapshot.docs.map((d) => d.id);
}

export class PersonInUseError extends LocalizedError {}

/**
 * Removing someone still listed on a trip would leave that trip pointing at a
 * person who no longer exists, and their card would quietly disappear from a
 * published page. So it is refused, and the owner is told where they appear.
 */
export async function deletePerson(personId: string): Promise<void> {
  const trips = await tripsWithPerson(personId);
  if (trips.length > 0) {
    throw new PersonInUseError({
      en:
        `This person is listed on ${trips.length} ${trips.length === 1 ? "adventure" : "adventures"}. Take them ` +
        "off those first — otherwise their crew card would quietly disappear " +
        "from the pages.",
      ru:
        `Этот человек указан в приключениях (${trips.length}). Сначала уберите его из них — ` +
        "иначе на их страницах пропадёт карточка команды.",
    });
  }

  await deleteDoc(doc(firestore(), collections.people, personId));
}
