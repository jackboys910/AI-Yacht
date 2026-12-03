import { siteConfig } from "../site";
import {
  renderEmailHtml,
  renderEmailText,
  type EmailContent,
  type OutgoingEmail,
} from "./shell";

/**
 * The letter that tells an organizer the panel exists (ТЗ v4, С-12).
 *
 * It is sent after the owner has approved somebody's idea and written their
 * address on the trip. The temptation is to send a link and leave it there,
 * and the plan says so in as many words: "Человек не знает, что у сайта есть
 * админка. Письмо должно объяснять это словами, а не присылать голую ссылку."
 * So the body is four steps, in order, with the address they must register on
 * spelled out — because registering on a different one produces an account
 * with no trip behind it, and that failure looks exactly like a broken site.
 *
 * Written in the language the person used when they sent the idea. To them
 * this is the site answering, not an internal notice.
 *
 * What it does not do is set a password or carry a token. Firebase's own
 * confirmation letter is the proof of who owns the address, and a second
 * mechanism invented here would be a second way in to get wrong.
 */

export interface OrganizerInviteData {
  /** The organizer's address — the one the trip is tied to. */
  email: string;
  /** Their name, if the idea carried one. */
  name?: string;
  /** The trip, in the organizer's language where there is a translation. */
  tripTitle: string;
  place?: string;
  startDate?: string;
  endDate?: string;
  /**
   * Where a reply goes.
   *
   * The letter is sent by a machine from a shared mailbox, and it tells the
   * person to come back to the owner for anything they may not do themselves
   * — so "reply to this letter" has to actually reach him.
   */
  ownerEmail?: string;
  /**
   * Whether the trip is on the site already.
   *
   * The client's wording for this letter is "has been approved and
   * successfully published", and most of the time only the first half of
   * that is true when it is sent: approving makes a draft, and the owner
   * publishes afterwards. A letter that announces a published page to
   * somebody who then cannot find it is worse than one that says plainly
   * where things stand, so the headline follows the trip rather than the
   * hope.
   */
  published?: boolean;
  locale: "en" | "ru";
}

const ADMIN_URL = `${siteConfig.url}/admin/`;
const ADMIN_LABEL = `${siteConfig.domain}/admin/`;

function dates(data: OrganizerInviteData): string {
  const from = data.startDate?.trim();
  const to = data.endDate?.trim();
  if (from && to) return `${from} — ${to}`;
  return from || to || "";
}

export function buildOrganizerInviteEmail(
  data: OrganizerInviteData,
): OutgoingEmail {
  const ru = data.locale === "ru";
  const who = data.name?.trim();

  const live = data.published === true;

  // Numbered rather than prose, and the address repeated inside step 2: this
  // is the one instruction in the letter that cannot be guessed at.
  //
  // Step 2 is where this letter differs from the one the client sketched. His
  // version handed over a temporary password; nothing here ever learns one,
  // because the person chooses their own when they register and no password
  // of anybody's travels by post.
  const steps = ru
    ? [
        `1. Откройте ${ADMIN_LABEL} — это панель сайта.`,
        `2. Нажмите «Создать аккаунт» и зарегистрируйтесь именно на этот адрес: ${data.email}. Пароль придумайте свой — его никто, кроме вас, не знает. Приключение привязано к адресу, другой не подойдёт.`,
        "3. Firebase пришлёт письмо с подтверждением — перейдите по ссылке из него. Без подтверждения доступ не откроется: так адрес никто не займёт за вас.",
        "4. Вернитесь в панель и войдите. Вы увидите своё приключение и заявки на него — больше ничего в панели вам не покажут.",
        "5. Зовите своих: ссылку на страницу приключения можно отправить кому угодно.",
      ].join("\n")
    : [
        `1. Open ${ADMIN_LABEL} — that is the site's control panel.`,
        `2. Press “Create an account” and register on this exact address: ${data.email}. Choose your own password — nobody else ever sees it. The adventure is tied to the address; another one will not do.`,
        "3. Firebase sends a confirmation letter — follow the link in it. Access stays shut until the address is confirmed, which is what stops anyone claiming it before you.",
        "4. Come back to the panel and sign in. You will see your adventure and the applications to it, and nothing else in the panel.",
        "5. Invite others: the link to the adventure's page can go to anyone.",
      ].join("\n");

  const content: EmailContent = {
    preheader: ru
      ? `Вы ведёте приключение «${data.tripTitle}». Вот как войти в панель.`
      : `You are running “${data.tripTitle}”. Here is how to get into the panel.`,
    brand: "NAZAROV.NET",
    kicker: ru ? "Организатор приключения" : "Adventure organizer",
    // Two headlines, because only one of them is ever true. Approving makes
    // a draft; publishing happens afterwards and is the owner's to do.
    title: live
      ? ru
        ? "Ваше приключение опубликовано!"
        : "Your adventure has been published!"
      : ru
        ? "Ваше приключение принято!"
        : "Your adventure has been approved!",
    subtitle: ru
      ? `${who ? `${who}, поздравляем! 🎉 ` : "Поздравляем! 🎉 "}Теперь вы официально организатор этого приключения.`
      : `${who ? `${who}, congratulations! 🎉 ` : "Congratulations! 🎉 "}You are now officially the Organizer of this adventure.`,
    rowsLabel: ru ? "Приключение" : "The adventure",
    rows: [
      { label: ru ? "Название" : "Title", value: data.tripTitle },
      { label: ru ? "Куда" : "Destination", value: data.place ?? "" },
      { label: ru ? "Когда" : "When", value: dates(data) },
      { label: ru ? "Панель" : "Panel", value: ADMIN_LABEL, href: ADMIN_URL },
      { label: ru ? "Адрес для входа" : "Sign in with", value: data.email },
    ],
    block: {
      label: ru ? "Что дальше" : "What happens next?",
      text: steps,
      emptyText: "",
    },
    // What they may and may not do, said here rather than discovered by
    // being refused: the database turns a publish attempt into an error
    // message, and an error message is a poor way to learn the rules.
    calloutHtml: ru
      ? "В панели вы заполняете программу, описание, фотографии и список вещей, " +
        "видите заявки на приключение. <strong>Публикация и даты остаются за владельцем</strong> — " +
        "если нужно что-то перенести или опубликовать, ответьте на это письмо. " +
        "Спасибо, что вы с нами, — и хорошего приключения!"
      : "In the panel you fill in the programme, the description, the photographs and the " +
        "packing list, and you see who applied. <strong>Publishing and the dates stay with the " +
        "owner</strong> — if something has to move or go live, reply to this letter. " +
        "Thank you for being part of our community, and have a great adventure!",
  };

  return {
    subject: ru
      ? `nazarov.net · Вы организатор приключения «${data.tripTitle}»`
      : `nazarov.net · You are the organizer of “${data.tripTitle}”`,
    html: renderEmailHtml(content),
    text: renderEmailText(content),
    fromName: "nazarov.net",
    replyTo: data.ownerEmail,
  };
}
