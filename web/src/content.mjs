/** The name of your product. It is in the menu, the page titles and the landing page. */
export const brand = "Plumline";

/** The menu of the app. `page` is the file in src/pages. */
export const menu = [
  { page: "app/index", href: "app", label: "Overview", icon: "house" },
  { page: "app/projects", href: "app/projects", label: "Projects", icon: "folder-kanban" },
  { page: "app/team", href: "app/team", label: "Team", icon: "users" },
  { page: "app/activity", href: "app/activity", label: "Activity", icon: "history" },
  { page: "app/account", href: "app/account", label: "Account", icon: "user-round" },
];

/**
 * The text of the landing page. It describes the sample product, so replace
 * it with yours. The plans are an example: this starter takes no payments.
 */

export const hero = {
  title: "Keep every project straight.",
  text: "Projects, tasks and dates for small teams. One calm list that everyone trusts, so nobody has to ask how it’s going.",
};

export const features = [
  {
    title: "See what’s late before it hurts",
    text: "The overview puts the next dates on top and marks the ones that slipped. Open it with your coffee and know where to look first.",
  },
  {
    title: "Break it into steps",
    text: "Every project is a short list of tasks. Tick one off and the bar moves, for you and for everybody else.",
  },
  {
    title: "Everyone knows who did what",
    text: "Invite your team with a link. The history shows each change with a name next to it, so a question takes one glance.",
  },
];

export const plans = [
  {
    name: "Free",
    price: "$0",
    note: "for as long as you like",
    includes: ["Up to 3 people", "Unlimited projects", "30 days of history"],
    button: "Start for free",
  },
  {
    name: "Team",
    price: "$6",
    note: "per person each month",
    includes: ["As many people as you need", "Owners and members", "The full history", "Answers within a day"],
    button: "Start with your team",
    main: true,
  },
];

export const questions = [
  { question: "Do I need to install anything?", answer: "No. It runs in the browser, on a phone too." },
  {
    question: "Who can see our projects?",
    answer: "Only the people in your team. Every request is checked on the server.",
  },
  {
    question: "What happens when someone leaves?",
    answer: "An owner removes them and their access ends at once. Their projects stay with the team.",
  },
];

/** The projects in the pictures on the landing page. */
export const sample = [
  {
    name: "New booking page",
    lead: "Noor Hadad",
    status: "active",
    done: 4,
    total: 5,
    due: "Was due 3 Apr",
    late: true,
  },
  { name: "Move to the new office", lead: "Ada Winter", status: "active", done: 4, total: 6, due: "Due 14 Apr" },
  { name: "Spring catalogue", lead: "Jonas Berg", status: "active", done: 4, total: 5, due: "Due 28 Apr" },
  { name: "Hire a second designer", lead: "Ada Winter", status: "planned", done: 1, total: 3, due: "Due 30 May" },
];

export const steps = [
  "Choose the products",
  "Take the photos",
  "Write the texts",
  "Check the prices",
  "Send to the printer",
];

export const story = [
  { who: "Noor Hadad", did: "ticked off", what: "Try it with real bookings", when: "12 minutes ago" },
  { who: "Jonas Berg", did: "joined the team", what: "", when: "2 hours ago" },
  { who: "Ada Winter", did: "added the project", what: "Hire a second designer", when: "yesterday" },
];
