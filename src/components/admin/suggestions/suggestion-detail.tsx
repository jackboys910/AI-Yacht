"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  AdventureSuggestion,
  Interest,
  SuggestionStatus,
  Trip,
} from "@/lib/content/types";
import {
  galleryFromSuggestion,
  patchSuggestion,
  tripFromSuggestion,
} from "@/lib/firebase/suggestions";
import { deleteSuggestion } from "@/lib/firebase/suggestions";
import { saveTrip, stripTripIds } from "@/lib/firebase/trips";
import { sendOrganizerInvite } from "@/lib/organizer-invite";
import { PrimaryButton, SecondaryButton } from "../fields";
import { failureText, useAdmin } from "../i18n";
import { Badge, Banner, StatusBadge } from "./suggestions-view";

const STATUSES: SuggestionStatus[] = [
  "new",
  "underReview",
  "needsInfo",
  "approved",
  "published",
  "declined",
];

/**
 * One idea, in full, with everything the owner can do to it (ТЗ v4, §3.4).
 *
 * Nothing the author wrote is editable here. An idea is a letter, and a letter
 * the recipient can rewrite is no longer evidence of what was asked for. What
 * the owner adds — a status, a note, a trip — lives beside it.
 */
export function SuggestionDetail({
  suggestion,
  interests,
  trips,
  onChanged,
  onBack,
}: {
  suggestion: AdventureSuggestion;
  interests: Interest[];
  trips: Trip[];
  onChanged: () => void;
  onBack: () => void;
}) {
  const { locale, t } = useAdmin();
  const router = useRouter();

  const [note, setNote] = useState(suggestion.adminNote ?? "");
  const [status, setStatus] = useState<SuggestionStatus>(suggestion.status);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const interest = interests.find((one) => one.id === suggestion.interestId);
  const madeTrip = suggestion.tripId
    ? trips.find((trip) => trip.id === suggestion.tripId)
    : undefined;

  async function run(what: () => Promise<string>, wrap: (detail: string) => string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      setNotice(await what());
      onChanged();
    } catch (cause) {
      setError(failureText(cause, locale, t, wrap));
    } finally {
      setBusy(false);
    }
  }

  /**
   * Approving the idea: a draft trip, and the author told about it.
   *
   * Pressing it twice must not make two trips, so the first thing the new trip
   * does is write its id back onto the idea; from then on the button is a link
   * to that trip instead. The status moves to "approved" at the same time —
   * making a trip from an idea *is* approving it, and asking the owner to also
   * remember to change a dropdown is how a queue stops being trustworthy.
   *
   * The letter goes by itself, which is the opposite of the rule in the trip
   * form, where the same letter waits for a button. The difference is that
   * there an address has merely been typed into a field, and here the owner
   * has just decided to hand this person a trip. Without the letter nothing
   * tells them: the panel they have never heard of now holds a trip of
   * theirs, and they are waiting for an answer that has already been given.
   *
   * A letter that fails to send does not undo the approval — the trip is
   * made, and the trip form has the button for a second attempt.
   */
  async function createTrip() {
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const gallery = await galleryFromSuggestion(suggestion);
      const draft = tripFromSuggestion(suggestion, trips, gallery);
      const tripId = await saveTrip(null, draft, trips);
      await patchSuggestion(suggestion.id, { tripId, status: "approved" });

      const invite = await sendOrganizerInvite({
        tripId,
        locale: suggestion.locale,
        name: suggestion.name,
      });
      setNotice(
        [
          t.suggestions.created,
          gallery.length > 0 ? t.suggestions.photosCarried(gallery.length) : "",
          invite.kind === "sent"
            ? t.suggestions.inviteSent(invite.to)
            : t.suggestions.inviteNotSent,
        ]
          .filter(Boolean)
          .join(" "),
      );
      onChanged();
    } catch (cause) {
      setError(failureText(cause, locale, t, t.suggestions.createFailed));
    } finally {
      setCreating(false);
    }
  }

  /**
   * The photographs, for a trip that was approved before they were carried
   * across.
   *
   * One trip exists in that state and there is no other way to mend it: the
   * owner cannot upload what he has never had, and re-approving is not
   * possible once the trip is made. Shown only while that is the case — an
   * idea with photographs whose trip has none.
   */
  const missingPhotos =
    madeTrip !== undefined &&
    madeTrip.gallery.length === 0 &&
    suggestion.photoLinks.length > 0;

  /**
   * An idea that remembers a trip nobody can open any more.
   *
   * It happens, and it happened here: the first trip made from an idea came
   * out without its photographs, so it was deleted — and the idea was left
   * saying "approved", pointing at nothing, with no way back. The id alone is
   * therefore not taken as proof the trip is there; the trip itself has to be
   * among the ones loaded. When it is not, the idea goes back to being one
   * that can be approved, and says why.
   */
  const tripGone = Boolean(suggestion.tripId) && madeTrip === undefined;

  async function carryPhotos() {
    if (!madeTrip) return;
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const gallery = await galleryFromSuggestion(suggestion);
      if (gallery.length === 0) {
        setError(t.suggestions.noPhotosToCarry);
        return;
      }
      await saveTrip(
        madeTrip.id,
        { ...stripTripIds(madeTrip), gallery, coverIndex: 0 },
        trips,
      );
      setNotice(t.suggestions.photosCarried(gallery.length));
      onChanged();
    } catch (cause) {
      setError(failureText(cause, locale, t, t.suggestions.createFailed));
    } finally {
      setCreating(false);
    }
  }

  /**
   * The decision, drawn twice — at the top and at the foot of the page.
   *
   * Once was not enough. At the foot it was never found; at the top alone it
   * is off the screen by the time the owner has read what he is deciding
   * about, and scrolling back up to a button is the sort of thing people do
   * not do. Both copies are this same element, so they cannot drift apart.
   */
  const decision = (
    <div className="mt-4 rounded-xl border border-border bg-card p-4">
      {madeTrip ? (
        <>
          <p className="text-sm text-muted-foreground">{t.suggestions.alreadyCreated}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <PrimaryButton
              onClick={() => router.push(`/admin/?view=trips&edit=${madeTrip.id}`)}
            >
              {madeTrip.title.en.trim()
                ? `${t.suggestions.openTrip}: ${madeTrip.title.en}`
                : t.suggestions.openTrip}
            </PrimaryButton>
            {missingPhotos && (
              <SecondaryButton disabled={creating || busy} onClick={() => void carryPhotos()}>
                {creating ? t.suggestions.creating : t.suggestions.carryPhotos}
              </SecondaryButton>
            )}
          </div>
          {missingPhotos && (
            <p className="mt-2 text-xs text-muted-foreground">
              {t.suggestions.carryPhotosHint}
            </p>
          )}
        </>
      ) : (
        <>
          {tripGone && (
            <p className="mb-3 text-sm text-muted-foreground">{t.suggestions.tripGone}</p>
          )}
          <PrimaryButton onClick={() => void createTrip()} disabled={creating || busy}>
            {creating ? t.suggestions.creating : t.suggestions.approve}
          </PrimaryButton>
          <p className="mt-2 text-xs text-muted-foreground">
            {t.suggestions.createTripHint}
          </p>
        </>
      )}
    </div>
  );

  return (
    <div className="max-w-3xl">
      {error && <Banner tone="warn">{error}</Banner>}
      {notice && <Banner tone="info">{notice}</Banner>}

      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* basis, not flex-1: a line whose basis is zero never wraps, and
            the buttons squeeze this column instead — see trips-view. */}
        <div className="min-w-0 grow basis-64">
          <h2 className="font-display text-xl">
            {suggestion.title.trim() || t.suggestions.untitled}
          </h2>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <StatusBadge status={suggestion.status} t={t} />
            {suggestion.createdAt && (
              <span>{t.suggestions.received(suggestion.createdAt.slice(0, 10))}</span>
            )}
            <span>·</span>
            <span>{t.suggestions.sentIn(t.suggestions.languages[suggestion.locale])}</span>
          </p>
        </div>
        <SecondaryButton onClick={onBack}>{t.suggestions.back}</SecondaryButton>
      </div>

      {/* At the top, where it is found: this used to be the only copy, and it
          used to live at the foot of the page under the note to oneself —
          where the manager it was written for could not find it at all. */}
      {decision}

      <Card title={t.suggestions.idea}>
        <Row label={t.suggestions.category}>
          {suggestion.categoryOther?.trim() ? (
            <>
              {interest?.name.en ?? t.suggestions.noDirection}
              <span className="ml-2">
                <Badge>{t.suggestions.otherCategory}: {suggestion.categoryOther}</Badge>
              </span>
            </>
          ) : (
            (interest?.name.en ?? t.suggestions.noDirection)
          )}
        </Row>
        <Block label={t.suggestions.description} text={suggestion.description} />
        <Row label={t.suggestions.place}>
          {suggestion.place}
          {/* Chosen on the map rather than typed: the point is the answer to
              "which Glastonbury", and it is one click from here. */}
          {typeof suggestion.placeLat === "number" &&
            typeof suggestion.placeLng === "number" && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${suggestion.placeLat}&mlon=${suggestion.placeLng}#map=12/${suggestion.placeLat}/${suggestion.placeLng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 whitespace-nowrap text-[color:var(--teal)] underline underline-offset-2"
              >
                {t.suggestions.onMap}
              </a>
            )}
        </Row>
        <Row label={t.suggestions.when}>{suggestion.when}</Row>
        <Row label={t.suggestions.budget}>{suggestion.budget}</Row>
        <Row label={t.suggestions.groupSize}>{suggestion.groupSize}</Row>
        <Row label={t.suggestions.experienceLevel}>
          {suggestion.experienceLevel && t.suggestions.levels[suggestion.experienceLevel]}
        </Row>
      </Card>

      <Card title={t.suggestions.author}>
        <Row label={t.suggestions.name}>{suggestion.name}</Row>
        <Row label={t.suggestions.email}>
          {suggestion.email && (
            <a
              href={`mailto:${suggestion.email}`}
              className="text-[color:var(--teal)] underline underline-offset-2"
            >
              {suggestion.email}
            </a>
          )}
        </Row>
        <Links label={t.suggestions.links} urls={suggestion.links} />
        <Block label={t.suggestions.experience} text={suggestion.experience} />
        <Block label={t.suggestions.audience} text={suggestion.audience} />
        <Photos label={t.suggestions.photoLinks} urls={suggestion.photoLinks} />
        <Row label={t.suggestions.source}>{suggestion.source}</Row>
      </Card>

      <Card title={t.suggestions.decision}>
        <div>
          <label
            htmlFor="suggestion-status"
            className="block text-sm font-medium"
          >
            {t.suggestions.status}
          </label>
          {/* Choosing is not doing. The list used to write to the database
              the moment it changed, and a telephone's picker changes as it
              is scrolled — so a status could be set by a thumb on its way
              past, with nothing on the screen to say it had happened. Now
              the list holds the choice and a verb commits it, exactly as the
              note below does. */}
          <select
            id="suggestion-status"
            value={status}
            disabled={busy}
            onChange={(event) => setStatus(event.target.value as SuggestionStatus)}
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-base outline-none transition focus:border-[color:var(--ring)] disabled:opacity-60 sm:w-auto"
          >
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {t.suggestions.statuses[value]}
              </option>
            ))}
          </select>
          <div className="mt-3">
            <SecondaryButton
              disabled={busy || status === suggestion.status}
              onClick={() =>
                void run(async () => {
                  await patchSuggestion(suggestion.id, { status });
                  return t.suggestions.statusChanged;
                }, t.suggestions.saveFailed)
              }
            >
              {t.suggestions.saveStatus}
            </SecondaryButton>
          </div>
        </div>

        <div>
          <label htmlFor="suggestion-note" className="block text-sm font-medium">
            {t.suggestions.note}
          </label>
          <textarea
            id="suggestion-note"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="mt-1.5 w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-base outline-none transition focus:border-[color:var(--ring)] focus:ring-2 focus:ring-[color:var(--ring)]/25"
          />
          <p className="mt-1 text-xs text-muted-foreground">{t.suggestions.noteHint}</p>
          <div className="mt-3">
            <SecondaryButton
              disabled={busy || note === (suggestion.adminNote ?? "")}
              onClick={() =>
                void run(async () => {
                  await patchSuggestion(suggestion.id, { adminNote: note });
                  return t.suggestions.noteSaved;
                }, t.suggestions.saveFailed)
              }
            >
              {t.suggestions.saveNote}
            </SecondaryButton>
          </div>
        </div>

      </Card>

      {/* And again at the foot, for the owner who has just finished reading. */}
      {decision}

      <div className="mt-6 flex flex-wrap items-center gap-3 pb-10">
        {confirmDelete ? (
          <>
            <span className="text-sm text-muted-foreground">
              {t.suggestions.deleteConfirm}
            </span>
            <SecondaryButton
              tone="danger"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await deleteSuggestion(suggestion.id);
                  onBack();
                  return "";
                }, t.suggestions.saveFailed)
              }
            >
              {t.field.deleteYes}
            </SecondaryButton>
            <SecondaryButton disabled={busy} onClick={() => setConfirmDelete(false)}>
              {t.field.deleteNo}
            </SecondaryButton>
          </>
        ) : (
          <SecondaryButton tone="danger" disabled={busy} onClick={() => setConfirmDelete(true)}>
            {t.suggestions.deleteIdea}
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-display text-lg">{title}</h3>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

/** One short answer. Absent answers still get a line: a gap is information. */
function Row({ label, children }: { label: string; children?: React.ReactNode }) {
  const { t } = useAdmin();
  const empty =
    children === undefined ||
    children === null ||
    children === "" ||
    children === false;

  return (
    <div className="grid gap-0.5 sm:grid-cols-[13rem_1fr] sm:gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`text-sm ${empty ? "text-muted-foreground/60" : ""}`}>
        {empty ? t.suggestions.empty : children}
      </span>
    </div>
  );
}

/** A long answer, kept on its own lines the way the author typed it. */
function Block({ label, text }: { label: string; text?: string }) {
  const { t } = useAdmin();
  const filled = Boolean(text?.trim());

  return (
    <div>
      <span className="text-sm text-muted-foreground">{label}</span>
      <p
        className={`mt-1 whitespace-pre-wrap text-sm ${
          filled ? "" : "text-muted-foreground/60"
        }`}
      >
        {filled ? text : t.suggestions.empty}
      </p>
    </div>
  );
}

/**
 * Links the author gave.
 *
 * `rel="noopener noreferrer nofollow"` and no `target` guesswork: these are
 * addresses typed by a stranger, so they open in a new tab without handing the
 * destination a handle on this page, and without passing any ranking on.
 */
/**
 * The reference photographs, as pictures.
 *
 * They used to be links the author typed, and a list of addresses was the
 * only honest way to show them — nobody wants an unknown website rendered
 * inside the panel. Since 24.11.2026 they are files in this project's own
 * storage, so they can simply be looked at, which is the whole reason the
 * client asked for uploads.
 *
 * An address that is not a picture any more — a file removed by hand, a
 * record from before the change — leaves the thumbnail broken rather than the
 * row missing, and the link under it still says where it pointed.
 */
function Photos({ label, urls }: { label: string; urls: string[] }) {
  const { t } = useAdmin();

  return (
    <div className="grid gap-0.5 sm:grid-cols-[13rem_1fr] sm:gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      {urls.length === 0 ? (
        <span className="text-sm text-muted-foreground/60">{t.suggestions.empty}</span>
      ) : (
        <ul className="flex flex-wrap gap-3">
          {urls.map((url) => (
            <li key={url}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                title={t.suggestions.openPhoto}
                className="block overflow-hidden rounded-xl border border-border"
              >
                {/* Someone else's upload at whatever size they sent: the
                    panel is not a static export, so a plain <img> with a box
                    around it is exactly right. */}
                <img
                  src={url}
                  alt=""
                  loading="lazy"
                  className="h-28 w-28 bg-muted object-cover transition hover:opacity-90"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Links({ label, urls }: { label: string; urls: string[] }) {
  const { t } = useAdmin();

  return (
    <div className="grid gap-0.5 sm:grid-cols-[13rem_1fr] sm:gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      {urls.length === 0 ? (
        <span className="text-sm text-muted-foreground/60">{t.suggestions.empty}</span>
      ) : (
        <ul className="space-y-1 text-sm">
          {urls.map((url) => (
            <li key={url} className="break-all">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-[color:var(--teal)] underline underline-offset-2"
              >
                {url}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
