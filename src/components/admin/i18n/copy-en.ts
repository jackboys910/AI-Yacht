import type { SignInReason } from "@/lib/firebase/auth";
import type { AdminViewId } from "../views";

/**
 * Every word of the admin panel's interface, in English (ТЗ v4, §6, criterion
 * С-13).
 *
 * This file is the source of the shape: `AdminCopy` is `typeof EN`, so the
 * Russian file has to carry exactly the same keys or it fails to compile. That
 * is the whole reason the two languages are separate files rather than one file
 * of `{ en, ru }` pairs — a missing translation is a type error here, while in
 * a pairs file a `ru` left as the English text looks perfectly fine.
 *
 * Nothing in here is `as const`: the inferred types have to be `string` and
 * `(n: number) => string` for the Russian file to be assignable to them.
 *
 * What is *not* here: anything a visitor reads. Trip text, interest names and
 * people's bios stay bilingual in the database whatever language the panel is
 * in — the owner fills both in from either interface (§6.3), and the two
 * language switches are kept apart for that reason.
 */

const EN = {
  shell: {
    documentTitle: "Admin — nazarov.net",
    panel: "Control panel",
    menu: "Menu",
    interface: "Interface",
    interfaceLanguage: "Panel language",
    organizer: "Your adventure",
    organizerPanel: "Adventure panel",
    toSite: "Open the site",
    signOut: "Sign out",
    comingSoon: (item: string) => `This section arrives with plan item ${item}.`,
  },

  app: {
    loading: "Loading…",

    noAccess: (email: string) =>
      `The account ${email} has nothing to manage here yet.`,
    noAccessHow:
      "The panel opens for two kinds of people: the owner of the site, and " +
      "whoever is running an adventure. If an adventure was meant to be yours, it is the " +
      "address on it that decides — check that you signed in with the same one.",
    ownerHint: (uid: string) =>
      `If this is the owner's account, it has to be added to the owners list in ` +
      `the database: collection "owners", document with the id ${uid}.`,

    verifyTitle: "One step left: confirm your address",
    verifySent: (email: string) =>
      `A letter went to ${email}. Open it and follow the link — that is what ` +
      `proves the address is yours, and it is the only thing standing between ` +
      `you and your adventure.`,
    verifySpam: "No letter after a minute or two? Look in the spam folder.",
    verifyDone: "I have confirmed it",
    verifyChecking: "Checking…",
    verifyNotYet:
      "Still not confirmed. Open the letter and follow the link, then press " +
      "the button again.",
    verifyResend: "Send the letter again",
    verifyResent: "Sent. It can take a minute.",

    unreachable: "Could not reach the database.",
    unreachableHow:
      "Check your connection and reload the page. If that does not help, the " +
      "Firestore access rules may not have been published.",
  },

  signIn: {
    subtitle: "Site control panel",
    email: "Email",
    password: "Password",
    submit: "Sign in",
    submitting: "Signing in…",
    register: "Create an account",
    registering: "Creating…",
    toRegister: "Running an adventure and have no account yet?",
    toRegisterAction: "Create one",
    toSignIn: "Already have an account?",
    toSignInAction: "Sign in",
    registerSubtitle: "For whoever is running an adventure",
    registerNote:
      "Use the address the adventure was offered to. Another one will make an " +
      "account and nothing else — it is the address that the adventure is tied to.",
    passwordHint: "Six characters at least.",
    failed: {
      invalidEmail: "That is not a valid email address.",
      invalidCredential: "Wrong email or password.",
      disabled: "This account has been disabled.",
      tooManyAttempts:
        "Too many sign-in attempts. Wait a few minutes and try again.",
      offline: "No connection to the server. Check your internet.",
      emailTaken:
        "There is already an account on this address. Sign in instead, or use " +
        "“Forgot the password”.",
      weakPassword: "That password is too short — six characters at the very least.",
      unknown: "Could not sign in. Please try again.",
    } satisfies Record<SignInReason, string>,
  },

  views: {
    trips: {
      label: "Adventures",
      description: "Creating, publishing, the archive and announcement emails.",
    },
    interests: {
      label: "Directions",
      description: "The Sailing, Snowboarding, Skydiving and Son tabs, and new ones.",
    },
    people: {
      label: "People",
      description: "The crew directory: photo, role and bio in both languages.",
    },
    suggestions: {
      label: "Adventure ideas",
      description: "Adventures suggested by visitors: review, approve or decline.",
    },
    applications: {
      label: "Applications",
      description: "Applications to join an adventure, and Solutions enquiries.",
    },
    subscribers: {
      label: "Subscribers",
      description: "Lists by direction, and a CSV export.",
    },
    settings: {
      label: "Settings",
      description: "Story, About, the Solutions copy, Calendly, counter thresholds.",
    },
  } satisfies Record<AdminViewId, { label: string; description: string }>,

  rebuild: {
    unconfigured:
      "The site does not update by itself — the Worker has no GitHub token.",
    updating: "The site is updating…",
    updated: (ago: string) => (ago ? `Site updated ${ago}.` : "Site updated."),
    failed: (ago: string) =>
      ago ? `The last site update failed ${ago}.` : "The last site update failed.",
    button: "Update the site",
    refused: "The site updated a moment ago — your changes are already on it.",
    /** "just now", "5 minutes ago"; empty when the time makes no sense. */
    ago: (seconds: number) => {
      if (seconds < 90) return "just now";
      const minutes = Math.round(seconds / 60);
      if (minutes < 60) return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
      const hours = Math.round(minutes / 60);
      if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
      const days = Math.round(hours / 24);
      return `${days} ${days === 1 ? "day" : "days"} ago`;
    },
  },

  field: {
    contentLanguage: "Content language",
    contentLanguageHint: "Which language of the text below you are editing",
    hasGaps: "has empty fields",
    empty: "no text",
    fillOther: "— fill in",
    fillOtherHint: "Switch the form to this language and fill the field in",
    lineCount: (count: number) => `${count} ${count === 1 ? "line" : "lines"}`,
    up: "Move up",
    down: "Move down",
    remove: "Remove",
    noMoreThan: (max: number) => `No more than ${max} can be added.`,
    addBlock: "+ Add block",
    removeBlock: "Remove block",
    blockAbsent: "The block is absent — it will not appear on the adventure page.",
    save: "Save",
    saving: "Saving…",
    cancel: "Cancel",
    delete: "Delete",
    deleteConfirm: "Delete?",
    deleteYes: "Yes, delete",
    deleteNo: "No",
    toList: "Back to the list",
  },

  image: {
    compressing: "Compressing…",
    uploading: "Uploading…",
    replace: "Replace photo",
    upload: "Upload photo",
    clear: "Remove",
    showAddress: "enter an address instead",
    hideAddress: "hide the address",
    address: "Image address",
    addressHint:
      "For images that are already on the site. Ones uploaded with the button " +
      "above are filled in here automatically.",
    uploadFailed: (detail: string) => `Could not upload: ${detail}`,
    measuring: "Measuring the image…",
    stored: (size: string) =>
      `Uploaded, ${size}. A smaller copy is kept for cards and phones.`,
    linked: (size: string) =>
      `An image from the site, ${size}. It was not uploaded to storage and will not be deleted.`,
    advice:
      "From a phone you can take a photo or pick one from the gallery. Photos " +
      "are resized and compressed before uploading.",
  },

  trips: {
    loading: "Loading the adventures…",
    notFound: "Adventure not found.",
    noInterests:
      "Set up at least one direction first — an adventure has to belong somewhere.",
    toInterests: "Go to directions",
    create: "New adventure",
    none: "No adventures yet.",
    showing: (shown: number, total: number) => `Showing ${shown} of ${total}.`,
    untitled: "Untitled",
    noInterest: "no direction set",
    filterStatus: "Status",
    filterInterest: "Direction",
    statuses: {
      all: "All",
      draft: "Drafts",
      published: "Published",
      past: "Past",
      archived: "Archive",
    },
    badges: {
      archived: "archived",
      past: "past",
      published: "published",
      draft: "draft",
      kidFriendly: "with kids",
      hiddenInPast: "hidden among past",
      announced: "announced",
    },
    booking: {
      open: "open for booking",
      fewSpots: "few spots left",
      soldOut: "sold out",
      completed: "completed",
    },
    edit: "Edit",
    duplicate: "Duplicate",
    archive: "Archive",
    restore: "Restore",
    duplicated:
      "A copy was created as a draft. Its photos are the same files, shared with the original.",
    restoredLive: "The adventure is back on the site.",
    restoredDraft: "The adventure is back in drafts.",
    archived: "The adventure was taken off the site into the archive.",
    delete: "Delete",
    deleteConfirm: "Delete for good?",
    deleted: "The adventure was deleted. Its photographs stay in storage.",
    emptyFilter: "No adventures match this filter.",
    showAll: "Show all",
    mine: {
      label: "My adventure",
      description: "Everything about the adventure you are running.",
      none:
        "Nothing here yet. An adventure appears once the owner writes your address " +
        "on it.",
      one: "This is your adventure. Change what you need; the owner publishes it.",
      several: (total: number) => `${total} adventures are yours.`,
      cannotPublish:
        "Publishing, the archive and moving the adventure between directions stay " +
        "with the owner — the database refuses them here, not just this screen.",
    },
    loadFailed: (detail: string) => `Could not load the adventures: ${detail}`,
  },

  settings: {
    loading: "Reading the settings…",
    loadFailed: (detail: string) => `Could not read the settings: ${detail}`,
    saveFailed: (detail: string) => `Could not save: ${detail}`,
    explain:
      "Everything the site says outside an adventure. An empty field keeps what the site says now — it never blanks a page, so there is no harm in saving with most of this untouched.",
    save: "Save settings",
    saved: "Saved. The site will show it after the next update.",
    emptyMeansDefault: "Empty = keep the current wording.",

    site: {
      title: "The site",
      subtitle: "Addresses and numbers the pages and the letters use.",
    },
    postalAddress: "Sender's postal address",
    postalAddressHint:
      "American law requires it in every mailing, and the announcement to subscribers will not send without it. A street address, a PO box or a registered agent's address.",
    calendly: "Calendly address",
    calendlyHint: "Where /solutions/ books a call. Empty keeps the one in use now.",
    channelId: "YouTube channel id",
    channelIdHint:
      "Looks like UCxxxxxxxxxxxxxxxxxxxxxx. The videos on the home page and on Story come from it. Playlists are set per direction, in Directions.",
    goingThreshold: "Show “going” from",
    interestedThreshold: "Show “interested” from",
    thresholdHint:
      "Below these the numbers stay hidden: “1 going” puts people off more than no number at all.",

    home: {
      title: "The first screen",
      subtitle: "The line above the letter S and the headline beside it.",
    },
    homeFields: {
      communityA: "First half of the line",
      communityB: "Second half, quieter",
      free: "The badge",
      noFees: "The small print beside it",
      titleA: "Headline, first line",
      titleB: "Headline, second line (gold)",
    },
    defaults: {
      communityA: "A community,",
      communityB: "not a business.",
      free: "100% free. Forever.",
      noFees: "No fees · No subscriptions · No commissions",
      titleA: "Sail. Ride. Jump.",
      titleB: "Explore. Build. Together.",
    },

    about: {
      title: "About: the opening and the closing",
      subtitle:
        "The middle of that page is the community concept and is not edited here — it is a document, agreed as a whole.",
    },
    aboutFields: {
      eyebrow: "Eyebrow",
      title: "Opening headline",
      paragraphs: "Opening paragraphs",
      paragraphsHint: "One paragraph per line.",
      closingTitle: "Closing headline",
      closingParagraphs: "Closing paragraphs",
      sign: "Signature",
    },

    story: {
      title: "Story",
      subtitle: "The owner's own page: the photograph, the text, the links.",
    },
    storyFields: {
      title: "Headline",
      text: "The text",
      textHint: "An empty line starts a new paragraph.",
      photo: "Photograph",
      links: "Links",
      linksHint: "Instagram, Facebook, YouTube — whatever belongs on that page.",
      addLink: "Add a link",
      link: "Link",
      linkLabel: "Name",
      linkUrl: "Address",
    },

    solutions: {
      title: "Solutions",
      subtitle: "The first screen of the services page and what is on it.",
    },
    solutionsFields: {
      heroTitle: "Headline",
      heroSubtitle: "Subtitle",
      services: "Services",
      addService: "Add a service",
      service: "Service",
      serviceTitle: "Name",
      serviceText: "What it is",
      projects: "Our work",
      projectsHint:
        "The cards on the services page, in this order. Until there is one here, the page shows nazarov.net and ctmass.com.",
      projectsEmpty: "No projects yet.",
      addProject: "Add a project",
      project: "Project",
      projectTitle: "Name",
      projectText: "One line about it",
      projectUrl: "Address",
      projectUrlHint: "Where the card leads, e.g. https://ctmass.com.",
      projectShot: "Screenshot",
      process: "How we work",
      processHint: "One step per line.",
    },
  },
  subscriberList: {
    loading: "Reading the list…",
    loadFailed: (detail: string) => `Could not read the subscribers: ${detail}`,
    none: "Nobody has subscribed yet.",
    count: (total: number, active: number) =>
      total === active
        ? `${total} ${total === 1 ? "subscriber" : "subscribers"}.`
        : `${total} ${total === 1 ? "address" : "addresses"}, ${active} of them still subscribed.`,
    showing: (shown: number, total: number) => `Showing ${shown} of ${total}.`,
    byDirection: "By direction",
    filterDirection: "Direction",
    filterState: "Who to show",
    states: {
      all: "Everyone",
      active: "Subscribed",
      unsubscribed: "Unsubscribed",
      viaInterested: "From “I'm interested”",
    },
    search: "Search by address",
    searchPlaceholder: "part of an email",
    emptyFilter: "Nobody here with those filters.",
    showAll: "Show everyone",
    download: "Download CSV",
    downloadHint:
      "Opens in Excel and in Google Sheets. The file follows the panel's language: a comma separates the columns in English, a semicolon in Russian — that is what each Excel expects.",
    columns: {
      email: "Email",
      directions: "Directions",
      language: "Language",
      source: "Came from",
      viaInterested: "Via I'm interested",
      unsubscribed: "Unsubscribed",
      createdAt: "Subscribed on",
      updatedAt: "Last change",
    },
    yes: "yes",
    no: "no",
    badges: {
      viaInterested: "from an adventure",
      unsubscribed: "unsubscribed",
    },
    noDirections: "no directions",
    remove: "Delete",
    removeConfirm: "Delete this address for good?",
    removeHint:
      "Unsubscribing is what the link in the letter does, and it keeps the record. This removes the address entirely — for somebody who asked for exactly that.",
    removed: "The address is deleted.",
    removeFailed: (detail: string) => `Could not delete it: ${detail}`,
  },
  tripForm: {
    edit: "Edit adventure",
    create: "New adventure",
    live: "published",
    contents: "Blocks",
    backup: "Last time, this adventure was left unsaved.",
    backupRestore: "Restore it",
    backupDiscard: "Not needed",
    missing: "Missing before it can be published",
    missingNone: "Everything required is filled in — the adventure can be published.",
    worthFinishing: "Worth finishing",
    saveChanges: "Save changes",
    saveDraft: "Save draft",
    publish: "Publish",
    unpublish: "Unpublish",
    preview: "Preview",
    discard: "Discard changes",
    back: "Back",
    deleteConfirm: "Delete this adventure?",
    saveFailed: (detail: string) => `Could not save: ${detail}`,

    basics: { title: "The basics", subtitle: "The first screen of the adventure page." },
    interest: "Direction",
    interestPlaceholder: "Choose a direction…",
    name: "Adventure title",
    startDate: "Start date",
    startDateHint: "In the form 2026-11-12.",
    endDate: "End date",
    endDateHint: "After it the adventure moves into Past by itself.",
    place: "Place",

    seats: {
      title: "Status and seats",
      subtitle: "Shown on the card and on the adventure page.",
    },
    bookingStatus: "Booking status",
    bookingStatusHint:
      "After the end date the status becomes Completed by itself; there is no need to change it by hand.",
    totalSeats: "Seats in total",
    seatsLeft: "Seats left",
    going: "How many people are going",
    goingHint:
      "Left empty, it is counted as total seats minus seats left. Fill it in to set your own number.",

    gallery: {
      title: "First-screen photos",
      subtitle:
        "One photo is enough to publish and ten is the most that fit. The last slide is usually the map. The cover is the one shown on the adventure card and in a link preview.",
    },
    galleryPhoto: (index: number) => `Photo ${index}`,
    galleryCover: (index: number) => `Photo ${index} · cover`,
    galleryAdd: "Add a photo",
    galleryEmpty: "No photos yet. One is enough to publish; more make a better first screen.",
    photoAddress: "Photo address",
    photoAlt: "Description for screen readers and for search",
    makeCover: "Make this the cover",

    price: { title: "Price", subtitle: "On the site this block is headed “Price”." },
    priceAmount: "Amount",
    priceAmountHint:
      "Plain text rather than a number: “$3,500” and “3500 $” are written differently.",
    priceIncluded: "What the price includes",
    priceIncludedHint: "One item per line.",
    priceNotIncluded: "What it does not include",

    placeBlock: {
      title: "The place",
      subtitle: "On the site this block is headed “The place”. Two to four paragraphs.",
    },
    placeParagraphs: "Description of the place",
    placeParagraphsHint: "No blank lines needed — one paragraph per line.",

    audience: {
      title: "Who it suits",
      subtitle: "On the site this block is headed “Is this adventure for you?”.",
    },
    audienceItems: "List items",
    note: "Note",

    whatYouGet: {
      title: "What you get",
      subtitle: "On the site this block is headed “What you get”. One to six cards.",
    },
    howToPrepare: {
      title: "How to prepare",
      subtitle: "On the site this block is headed “How to prepare”.",
    },
    card: (index: number) => `Card ${index}`,
    cardAdd: "Add a card",
    cardsEmpty: "No cards yet.",
    cardTitle: "Heading",
    cardText: "Text",

    program: {
      title: "Programme by stage",
      subtitle: "On the site this block is headed “Program”.",
    },
    stage: (index: number) => `Stage ${index}`,
    stageAdd: "Add a stage",
    stagesEmpty: "No stages yet.",
    stageDuration: "How long",
    stagePlace: "Place",
    stageText: "Description",
    programNote: "Note on the programme",

    route: {
      title: "Day by day",
      subtitle: "On the site this block is headed “Day by day”.",
    },
    routeIntro: "Introduction",
    day: (index: number) => `Day ${index}`,
    dayAdd: "Add a day",
    daysEmpty: "No days yet.",
    dayDate: "Date, as it should be shown",
    dayDateHint: "Plain text: the month is written differently in English and Russian.",
    dayPlace: "Place",
    dayText: "What happens that day",
    dayPhoto: "Photo of the day",

    map: {
      title: "Map",
      subtitle:
        "On the site this block is headed “Route map”. Pictures of the route and, if needed, a point on the map.",
    },
    mapImage: (index: number) => `Picture ${index}`,
    mapImageAdd: "Add a picture",
    mapImagesEmpty: "No pictures yet.",
    mapImageAddress: "Picture address",
    mapCaption: "Caption under the map",
    latitude: "Latitude",
    longitude: "Longitude",

    media: {
      title: "Photos and videos",
      subtitle: "On the site this block is headed “Photos & videos”.",
    },
    mediaPhotosEmpty: "No photos yet.",
    video: (index: number) => `Video ${index}`,
    videoAdd: "Add a video",
    videosEmpty: "No video links yet.",
    videoUrl: "YouTube link",

    crew: {
      title: "Crew",
      subtitle:
        "On the site this block is headed “Your crew”. People come from the directory; there is no need to type them in again.",
    },
    crewNoDirectory:
      "The directory is empty. Add people in the People section — after that they can be put on any adventure.",
    crewNobody: "Nobody added.",
    crewAdd: "Add from the directory",
    crewChoose: "Choose a person…",

    rules: {
      title: "Format and rules",
      subtitle: "On the site this block is headed “Rules & safety”.",
    },
    rulesTitle: "Heading",
    rulesText: "Text",

    faq: {
      title: "Questions and answers",
      subtitle: "On the site this block is headed “FAQ”. With no pairs, the block does not appear.",
    },
    question: (index: number) => `Question ${index}`,
    questionAdd: "Add a question",
    questionsEmpty: "No questions yet.",
    faqQuestion: "Question",
    faqAnswer: "Answer",

    flags: {
      title: "Flags and address",
      subtitle: "Housekeeping — this block does not exist on the adventure page.",
    },
    slug: "Page address",
    kidFriendly: "Children welcome (kid-friendly)",
    kidFriendlyHint:
      "The adventure gets a “Kids welcome” mark, the application form gains a question about children, and it appears on the Son tab.",
    kidAgeFrom: "Children's age, from",
    kidAgeTo: "Children's age, to",
    organizer: "Organizer's email",
    organizerHint:
      "Who, besides you, this adventure is open to. Filled in by itself when the " +
      "adventure was made from an idea. Once the address is confirmed, that person " +
      "sees this adventure in the panel — and nothing else.",
    fromIdea: "Made from an idea sent through the site.",
    invite: {
      title: "Letter about the panel",
      explain:
        "Nobody knows a site has an admin panel. The letter says what it is " +
        "and walks them through it: open /admin/, create an account on this " +
        "address, confirm it, sign in.",
      language: "Language of the letter",
      send: "Send the letter",
      resend: "Send again",
      sending: "Sending…",
      sent: (at: string) => `Letter sent ${at}.`,
      already: (at: string) => `It had already gone out ${at}.`,
      wentAt: (at: string) => `Letter about the panel sent ${at}.`,
      neverSent: "The letter has not gone out yet.",
      saveFirst: "Save the adventure first: the letter is about an adventure that exists.",
      needsEmail: "Write the organizer's address first.",
      absent:
        "A letter can only be sent from the live site — there is no server " +
        "behind the panel here.",
      unconfigured:
        "Sending is not set up: the Worker has no EmailJS key for it.",
      failed: "The letter did not go out.",
    },
    announce: {
      title: "Announcement to subscribers",
      explain:
        "A letter about this adventure to everyone subscribed to its direction, " +
        "each in the language they subscribed in. The photograph, the name, " +
        "the dates, the place and a button to the page — nothing else.",
      recipients: (count: number) =>
        count === 1 ? "1 subscriber of this direction" : `${count} subscribers of this direction`,
      byLocale: (en: number, ru: number) => `${en} in English, ${ru} in Russian`,
      nobody: "Nobody is subscribed to this direction yet — there is nobody to write to.",
      preview: "What will arrive",
      previewEn: "English",
      previewRu: "Russian",
      send: "Send to subscribers",
      resume: (left: number) => `Carry on — ${left} left`,
      sending: (done: number, total: number) => `Sending… ${done} of ${total}`,
      sentAt: (at: string) => `The announcement went out ${at}.`,
      progress: (done: number, total: number) => `Written to ${done} of ${total}.`,
      failedSome: (count: number) =>
        count === 1
          ? "One letter was refused by the mail service; its address is listed below."
          : `${count} letters were refused by the mail service; their addresses are listed below.`,
      again: "Send it again",
      againConfirm:
        "Everybody has already had this announcement. Send the same letter to all of them a second time?",
      againYes: "Yes, send it again",
      againNo: "No",
      restarted: "Starting over — press “Send to subscribers” to begin.",
      limit: (count: number, limit: number) =>
        `${count} letters out of the ${limit} a month the EmailJS plan allows, shared with ctmass.com. What is left of it is visible in the EmailJS dashboard.`,
      overLimit:
        "This mailing alone is most of the monthly allowance, which is shared with ctmass.com. Check what is left in the EmailJS dashboard before sending.",
      saveFirst: "Save and publish the adventure first — an announcement is about a page that exists.",
      draft: "Only a published adventure can be announced: the letter leads to its page.",
      noPostal:
        "The sender's postal address is missing. American law requires it in every mailing, so nothing can be sent until it is filled in (Settings, item 4.3 of the plan).",
      unconfigured: "Sending is not set up: the Worker has no EmailJS key.",
      absent:
        "A mailing can only be sent from the live site — there is no server behind the panel here.",
      failed: "The mailing stopped. Press again to carry on from where it stopped.",
      closingTab:
        "Keep this page open while it sends. Closing it stops the mailing; nothing is lost and nobody is written to twice — reopen the adventure and carry on.",
    },
    showInPast: "Show among past adventures",
    showInPastHint:
      "Switched off, the adventure will not appear in this tab's “Past adventures” block once it is over.",

    social: {
      title: "For social networks",
      subtitle:
        "The heading and description shown when the link is sent in Facebook, Telegram or WhatsApp.",
    },
    socialTitle: "Preview heading",
    socialTitleHint: "Left empty, the adventure's title is used.",
    socialDescription: "Preview description",
    socialDescriptionHint: "Left empty, the description of the place is used.",

    bookingLabels: {
      open: "Open for booking",
      fewSpots: "Few spots left",
      soldOut: "Sold out",
      completed: "Completed",
    },
  },

  preview: {
    banner: "Preview — this is how visitors will see the adventure.",
    draft: "A draft; it is not on the site yet.",
    back: "Back to the form",
  },

  interests: {
    loading: "Loading the directions…",
    notFound: "Direction not found",
    create: "New direction",
    none: "No directions yet.",
    count: (total: number) =>
      `Directions: ${total}. The order here is the order in the site's menu.`,
    hidden: "hidden from the site",
    noPast: "no past adventures",
    inSuggestForm: "in the idea form",
    isOther: "“Other” category",
    collector: "gathers adventures with children",
    edit: "Edit",
    editTitle: "Edit direction",
    createTitle: "New direction",
    name: "Tab name",
    nameHint:
      "By §16 of the spec the tabs are named in English in both language versions — but the Russian field is here if you want otherwise.",
    slug: "Tab address",
    slugHint: (slug: string) =>
      `The page will be at nazarov.net/${slug}/ and nazarov.net/ru/${slug}/`,
    caption: "Caption under the home-page section",
    description: "Description of the tab",
    cover: "Tab cover",
    order: "Order in the menu",
    orderHint: "Lower is further left in the “MY INTERESTS” block and higher on the home page.",
    playlist: "YouTube playlist",
    playlistHint: "Optional. Videos from this playlist appear on the tab's page.",
    showPast: "Show past adventures",
    showPastHint:
      "Switched off, this tab has no “Past adventures” block at all, even when there are past adventures.",
    hide: "Hide the tab from the site",
    hideHint:
      "The tab disappears from the menu and the home page, but the adventures survive and come back with it.",
    collects: "Gather adventures with children from other tabs",
    suggestable: "Offer in the Suggest an Adventure form",
    suggestableHint:
      "Independent of the tab being visible. A direction can be suggestable " +
      "before it has a single adventure — a tab with nothing under it is worse " +
      "than no tab.",
    suggestOther: "This is the “Other” category",
    suggestOtherHint:
      "Whoever picks it is asked to name their own category. Usually only one " +
      "direction has this.",
    collectsHint:
      "This is how the Son tab works: it shows every adventure marked kid-friendly. They are the same adventures, not copies.",
    loadFailed: (detail: string) => `Could not load the directions: ${detail}`,
    saveFailed: (detail: string) => `Could not save: ${detail}`,
    deleteFailed: (detail: string) => `Could not delete: ${detail}`,
  },

  people: {
    loading: "Loading the directory…",
    notFound: "Person not found.",
    create: "New person",
    none: "Nobody yet. People from the directory can be put on any adventure without typing them in again.",
    count: (total: number) =>
      `People: ${total}. They can be put on any adventure without typing them in again.`,
    unnamed: "No name",
    edit: "Edit",
    editTitle: "Edit person",
    createTitle: "New person",
    name: "Name",
    role: "Role",
    roleHint: "How the person is captioned in the “Your crew” block of an adventure page.",
    bio: "Bio",
    photo: "Photo",
    loadFailed: (detail: string) => `Could not load the directory: ${detail}`,
    saveFailed: (detail: string) => `Could not save: ${detail}`,
    deleteFailed: (detail: string) => `Could not delete: ${detail}`,
  },

suggestions: {
    loading: "Loading the ideas…",
    none: "No ideas yet. They arrive through the Suggest an Adventure form on the site.",
    count: (total: number, fresh: number) =>
      fresh > 0 ? `Ideas: ${total}, of them ${fresh} unread.` : `Ideas: ${total}.`,
    notFound: "Idea not found.",
    emptyFilter: "No ideas with this status.",
    showAll: "Show all",
    untitled: "Untitled idea",
    noDirection: "direction not set",
    filterStatus: "Status",
    statuses: {
      all: "All",
      new: "New",
      underReview: "Under review",
      needsInfo: "Needs info",
      approved: "Approved",
      published: "Published",
      declined: "Declined",
    },
    open: "Open",
    back: "Back to the list",
    received: (when: string) => `Received ${when}`,
    sentIn: (language: string) => `Filled in on the ${language} site`,
    languages: { en: "English", ru: "Russian" },

    idea: "The idea",
    author: "Who sent it",
    category: "Category",
    otherCategory: "Their own category",
    description: "The idea",
    place: "Destination",
    when: "When",
    budget: "Budget per person",
    groupSize: "Group size",
    experienceLevel: "Experience level",
    levels: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced",
      allLevels: "All levels",
    },
    name: "Name",
    email: "Email",
    links: "Social links",
    experience: "Their experience organizing",
    audience: "Who they want to bring together",
    photoLinks: "Photos and references",
    onMap: "on the map",
    openPhoto: "Open the file",
    source: "Sent from",
    empty: "— not filled in —",

    decision: "What to do with this adventure",
    saveStatus: "Set the status",
    status: "Status",
    note: "Note to yourself",
    noteHint: "Only you see it. The author never does.",
    saveNote: "Save the note",
    noteSaved: "Note saved.",
    statusChanged: "Status changed.",

    approve: "Approve and create the adventure",
    createTripHint:
      "Makes a draft in Adventures with the fields and the photographs carried across, " +
      "in the language they were written in, and writes to the author: their idea " +
      "is accepted and the panel is where they fill the rest in. The dates are yours to set.",
    photosCarried: (count: number) =>
      count === 1 ? "One photograph carried across." : `${count} photographs carried across.`,
    inviteSent: (to: string) => `The author has been written to at ${to}.`,
    inviteNotSent:
      "The letter to the author did not go out — send it from the adventure, under “Organizer”.",
    carryPhotos: "Carry the photographs over",
    carryPhotosHint:
      "This adventure was made before photographs were carried across, and it has none. " +
      "They go to the first screen; the cover is the first of them.",
    noPhotosToCarry: "There is nothing to carry: the idea has no uploaded photographs.",
    creating: "Creating…",
    openTrip: "Open the adventure",
    alreadyCreated: "An adventure has already been made from this idea.",
    tripGone:
      "The adventure made from this idea has been deleted. Approving it again makes " +
      "a new one, photographs and all.",
    created: "A draft was created. The idea is now marked approved.",

    deleteIdea: "Delete the idea",
    deleteConfirm: "Delete this idea? It cannot be brought back.",

    loadFailed: (detail: string) => `Could not load the ideas: ${detail}`,
    saveFailed: (detail: string) => `Could not save: ${detail}`,
    createFailed: (detail: string) => `Could not create the adventure: ${detail}`,
  },

  applications: {
    loading: "Loading the applications…",
    none: "Nobody has applied yet.",
    noneHere: "No applications match this filter.",
    count: (total: number, fresh: number) =>
      fresh > 0
        ? `Applications: ${total}, ${fresh} not decided yet`
        : `Applications: ${total}`,
    filter: "Status",
    byTrip: "Adventure",
    allTrips: "All adventures",
    unknownTrip: "An adventure that is no longer here",
    noName: "No name given",
    email: "Email",
    contact: "Phone / messenger",
    city: "Lives in",
    kids: "Children",
    source: "Came from",
    why: "Why this adventure",
    about: "What they are like to travel with",
    bring: "What they bring",
    accept: "Accept",
    decline: "Decline",
    undo: "Back to undecided",
    statuses: {
      all: "All",
      new: "Not decided",
      accepted: "Accepted",
      declined: "Declined",
    },
    languages: { en: "English", ru: "Russian" },
    kinds: { trips: "Adventures", solutions: "Solutions" },
    loadFailed: (detail: string) => `Could not load the applications: ${detail}`,
    saveFailed: (detail: string) => `Could not save the decision: ${detail}`,
  },

  inquiries: {
    loading: "Loading the enquiries…",
    none: "Nobody has asked for a project yet.",
    noneHere: "No enquiries match this filter.",
    count: (total: number, fresh: number) =>
      fresh > 0
        ? `Enquiries: ${total}, ${fresh} not dealt with`
        : `Enquiries: ${total}`,
    filter: "Show",
    states: { all: "All", new: "Not dealt with", handled: "Dealt with" },
    noName: "No name given",
    email: "Email",
    phone: "Phone",
    source: "Came from",
    message: "What they need",
    markHandled: "Mark as dealt with",
    undo: "Back to the queue",
    loadFailed: (detail: string) => `Could not load the enquiries: ${detail}`,
    saveFailed: (detail: string) => `Could not save that: ${detail}`,
  },

  error: {
    permissionDenied:
      "the database refused access — either the Firestore rules have not been " +
      "published, or this account is not in the list of owners.",
  },
};

export type AdminCopy = typeof EN;

export default EN;
