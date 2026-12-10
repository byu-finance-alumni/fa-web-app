import { ROLE } from "@/constants/roles";
import { CAPABILITY, hasCapability } from "@/constants/capabilities";

/**
 * Shared navigation model for the app shell — consumed by both the desktop
 * `Sidebar` and the mobile "More" menu so the two never drift. Gating legend
 * (see `getVisibleNav`):
 *   (no flag)      → every role
 *   hideViewOnly   → student and up (hidden from view_only / "Professor")
 *   capability     → holders of that capability code (see @/constants/capabilities)
 *   anyCapability  → holders of AT LEAST ONE of these codes
 *   superAdminOnly → super_admin, engineer
 *   vocabOnly      → holders of the vocab_admin capability (engineer + granted)
 *   engineerOnly   → engineer only
 *
 * There is deliberately NO `fullAccessOnly` flag any more: fa-web-api #379
 * dissolved the blanket `alumni.full` capability into per-section codes, and a
 * role check would hide a screen from a role the engineer has deliberately
 * granted, making the permission toggle look broken. Gate on `capability`.
 */

/** Gating flags — shared by leaves and groups, so a whole group can be gated. */
type NavGating = {
  /** Capability code required to see this item (fa-web-api #379). */
  capability?: string;
  /**
   * Any ONE of these codes is enough. For a screen with a full and a read-only
   * tier — Needs Surveying shows its Progress tab alone to `surveys.progress`
   * and the whole console to `surveys.manage` — so the entry appears for both.
   */
  anyCapability?: readonly string[];
  superAdminOnly?: boolean;
  engineerOnly?: boolean;
  vocabOnly?: boolean;
  hideViewOnly?: boolean;
};

/** A navigable entry. `children` is declared (as `undefined`) so a plain
 *  `item.children ? … : …` narrows the union in both directions. */
export type NavLeaf = NavGating & {
  href: string;
  label: string;
  children?: undefined;
};

/**
 * A collapsible section. Groups are toggles, never links — `href` is only the
 * section root for the older top-level groups and is deliberately optional, so
 * a purely organisational group (Engineer → Security) does not have to invent a
 * route that does not exist.
 *
 * Groups nest: `children` is `NavItem[]`, not `NavLeaf[]`.
 */
export type NavGroup = NavGating & {
  href?: string;
  label: string;
  children: NavItem[];
};

export type NavItem = NavLeaf | NavGroup;

export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  // EXPERIMENT (experiment/top-nav): eleven top-level entries fitted down a
  // sidebar, where vertical space is cheap and a long list reads fine. Across a
  // bar they crowd, and "Job and Internship Links" wrapped to two lines on a 1900px
  // screen. Regrouped to eight, on ONE rule: an entry stays top-level if it is
  // somewhere staff work out of daily, and moves into a group if it is a place
  // they visit for a reason.
  //
  // Nothing is hidden and no route changed — `LEAF_HREFS` is identical, so
  // every gate, redirect and active-route test still describes the same set.
  {
    href: "/alumni",
    label: "People",
    children: [
      { href: "/alumni", label: "Alumni" },
      { href: "/friends", label: "Friends" },
    ],
  },
  // Engagement (#887; was "Outreach" until fa-web-app#999): Events and
  // NetTreks under one entry, at the owner's request. Not "Activities" because
  // Insights already holds an "Activity" page and the two would read as the
  // same thing. The rename is the LABEL only: routes stay under /outreach.
  // NetTreks is Amy's per-area NetTrek Hosts / Area Alumni reports. Every
  // backend route behind it is gated on `alumni.export` — the reports are lists
  // of named alumni with contact details, built to be downloaded — so the entry
  // is gated on the same code rather than shown to roles it would 403. Events
  // stays visible to everyone, so the group always appears.
  {
    href: "/events",
    label: "Engagement",
    children: [
      { href: "/events", label: "Events" },
      // The Outreach interest lists — who said on the survey they would come
      // to a conference, speak, sponsor or mentor. Same lists of named alumni
      // with contact details as NetTreks, behind the same `alumni.export` gate
      // on every backend route, so the same gate here. The event-related
      // entries sit together right under Events (Jake, 2026-11-03).
      {
        href: "/outreach/speakers",
        label: "Event Speakers",
        capability: CAPABILITY.ALUMNI_EXPORT,
      },
      {
        href: "/outreach/sponsors",
        label: "Event Sponsors",
        capability: CAPABILITY.ALUMNI_EXPORT,
      },
      // Case Competition Hosts and Event Help (fa-web-api #682): the same
      // kind of list, behind the same gate.
      {
        href: "/outreach/event_help",
        label: "Event Help",
        capability: CAPABILITY.ALUMNI_EXPORT,
      },
      {
        href: "/outreach/conference",
        label: "Conference Interest",
        capability: CAPABILITY.ALUMNI_EXPORT,
      },
      {
        href: "/outreach/case_competition",
        label: "Case Competition Hosts",
        capability: CAPABILITY.ALUMNI_EXPORT,
      },
      { href: "/nettreks", label: "NetTreks", capability: CAPABILITY.ALUMNI_EXPORT },
      {
        href: "/outreach/mentors",
        label: "Alumni Mentors",
        capability: CAPABILITY.ALUMNI_EXPORT,
      },
    ],
  },
  // Map, Statistics, Activity and Job and Internship Links: places you go to look at
  // something, rather than places you work out of. Seven top-level entries now.
  //
  // Job and Internship Links (api #441) moved in here at the owner's request. The code
  // comment it arrived with argued for keeping it top-level — a browsing surface
  // rather than a one-off admin task — which was the right call down a sidebar
  // where an eighth entry costs nothing. Across a bar it is one of the widest
  // labels, and it keeps its full wording here because that wording was chosen
  // deliberately (a test in opportunityLinks.test.ts pins it).
  {
    label: "Insights",
    children: [
      { href: "/map", label: "Map" },
      // Reports (#775): named shortcuts to the lists staff run often. It sits
      // here rather than under Manage because it is a place you go to LOOK at
      // something — it changes nothing and every entry is a link out.
      //
      // Gated on REPORTS_ADVANCED, the same capability as Data quality, Tasks
      // and Activity: the page reads `GET /dashboard/data-quality`, which the
      // backend gates on exactly that code, so a wider gate here would render a
      // screen whose numbers 403. It is deliberately NOT gated on
      // `surveys.manage` even though two entries need it — those two rows hide
      // themselves, and hiding the whole page would take the missing-data
      // reports away from everyone who cannot run a survey campaign.
      { href: "/reports", label: "Reports", capability: CAPABILITY.REPORTS_ADVANCED },
      { href: "/statistics", label: "Statistics" },
      {
        href: "/activity",
        label: "Activity",
        capability: CAPABILITY.REPORTS_ADVANCED,
      },
      {
        href: "/links",
        label: "Job and Internship Links",
        capability: CAPABILITY.SURVEYS_MANAGE,
      },
    ],
  },

  {
    // No gate on the group itself — `getVisibleNav` drops it when none of its
    // children survive, so the section appears for exactly the roles that hold
    // at least one of the capabilities below.
    href: "/manage",
    label: "Manage",
    children: [
      { href: "/tasks", label: "Tasks", capability: CAPABILITY.REPORTS_ADVANCED },
      {
        // Either tier (fa-web-api #866 follow-on): `surveys.manage` gets the
        // campaign console, `surveys.progress` (students) the read-only
        // Progress tab alone. The page itself decides which it renders.
        href: "/needs-surveying",
        label: "Needs Surveying",
        anyCapability: [CAPABILITY.SURVEYS_MANAGE, CAPABILITY.SURVEYS_PROGRESS],
      },
      {
        href: "/pay-it-forward",
        label: "Pay It Forward",
        capability: CAPABILITY.DONATIONS_VIEW,
      },
      {
        href: "/data-quality",
        label: "Data quality",
        capability: CAPABILITY.REPORTS_ADVANCED,
      },
      {
        href: "/admin/import",
        label: "Import",
        capability: CAPABILITY.ALUMNI_IMPORT,
      },
      {
        href: "/admin/import/update",
        label: "Update",
        capability: CAPABILITY.ALUMNI_IMPORT,
      },
    ],
  },

  {
    href: "/admin",
    label: "Admin",
    children: [
      { href: "/admin", label: "Users", superAdminOnly: true },
      { href: "/audit", label: "Audit", superAdminOnly: true },
      { href: "/vocabulary", label: "Vocabulary", vocabOnly: true },
    ],
  },
  {
    href: "/engineer",
    label: "Engineer",
    engineerOnly: true,
    children: [
      { href: "/engineer/permissions", label: "Permissions", engineerOnly: true },
      { href: "/engineer/preview", label: "Preview as role", engineerOnly: true },
      { href: "/engineer/surveys", label: "Surveys", engineerOnly: true },
      {
        href: "/engineer/campaign-groups",
        label: "Campaign groups",
        engineerOnly: true,
      },
      {
        // The incident/abuse cluster, gathered out of the flat Engineer list.
        // These four answer one question — who got in, who tried, who is in
        // right now, and how do I shut the doors — and they are the screens
        // reached under time pressure, so they read better as one named place
        // than as four siblings of the day-to-day config tools.
        //
        // Deliberately NOT in here: Permissions (role configuration, changed on
        // an ordinary working day, not during an incident), Preview as role (a
        // read-only QA lens), Surveys (campaign operations) and Support contacts
        // (error-screen content). Folding those in would make "Security" mean
        // "engineer stuff", which is what the Engineer group already means.
        //
        // No `href`: there is no /engineer/security route and there must not
        // appear to be one — the header is a disclosure toggle, not a link.
        label: "Security",
        engineerOnly: true,
        children: [
          { href: "/engineer/logins", label: "Logins", engineerOnly: true },
          {
            href: "/engineer/login-failures",
            label: "Login failures",
            engineerOnly: true,
          },
          // Who is signed in RIGHT NOW, and the control to end it. Sits with the
          // two sign-in logs because it answers the same class of question, but
          // it is an inventory rather than a history — and it is the only one of
          // the three that can act, not just report.
          { href: "/engineer/sessions", label: "Sessions", engineerOnly: true },
          // The site-wide pause — and the home of the automatic IP blocks and
          // the login-attack table. It was reachable only from the /engineer
          // console page or by typing the URL, which is the wrong place for a
          // kill switch: it is wanted during an incident, when nobody is
          // browsing a card grid.
          {
            href: "/engineer/maintenance",
            label: "Maintenance mode",
            engineerOnly: true,
          },
        ],
      },
      {
        href: "/engineer/support-contacts",
        label: "Support contacts",
        engineerOnly: true,
      },
    ],
  },
];

/** Every navigable leaf href beneath `item` — group headers are toggles, not
 *  links, so a group contributes its descendants and never itself. */
export const leafHrefs = (item: NavItem): string[] =>
  item.children ? item.children.flatMap(leafHrefs) : [item.href];

/** Every navigable leaf href, plus the standalone privacy link — for resolving
 *  the active nav item. */
export const LEAF_HREFS: string[] = [...NAV.flatMap(leafHrefs), "/privacy"];

/** The active link is the LONGEST leaf href the current path matches (exact, or
 *  as a "/parent/…" prefix) — so a deeper route wins over a shorter prefix. */
export const resolveActiveHref = (pathname: string): string | null =>
  LEAF_HREFS.reduce<string | null>((best, href) => {
    const matches = pathname === href || pathname.startsWith(`${href}/`);
    if (!matches) return best;
    return best === null || href.length > best.length ? href : best;
  }, null);

/* ==================================================================== *
 * Group open/closed state
 *
 * Nothing here is persisted — no storage, no cookie. A group's open state is
 * derived from exactly two things: whether the current route lives inside it,
 * and whether the user has toggled it since arriving on this route.
 * ==================================================================== */

/** Stable identity for a group, unique across the tree — a nested group may
 *  repeat a label under a different parent, so ancestors are part of the key. */
export const navGroupKey = (
  ancestorLabels: readonly string[],
  label: string,
): string => [...ancestorLabels, label].join(" / ");

/** DOM id of the panel a group's toggle button controls (`aria-controls`). */
export const navGroupPanelId = (key: string): string =>
  `nav-group-${key
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

/**
 * Manual toggles, stamped with the route they were made on.
 *
 * The stamp is the whole point. A collapse is an opinion about the page you are
 * looking at, not a standing preference, so it is discarded the moment the route
 * changes. That is what guarantees "you never land on a page whose nav entry is
 * hidden" — including via the back button, which does not remount the shell and
 * would otherwise carry a stale collapse into the page it lands on.
 */
export type NavToggles = {
  readonly pathname: string;
  readonly open: Readonly<Record<string, boolean>>;
};

export const NO_NAV_TOGGLES: NavToggles = { pathname: "", open: {} };

/** The toggles that still apply on `pathname`; a route change discards them. */
export const currentNavToggles = (
  toggles: NavToggles,
  pathname: string,
): Readonly<Record<string, boolean>> =>
  toggles.pathname === pathname ? toggles.open : {};

/** Record one group's new open state against the current route. */
export const toggleNavGroup = (
  toggles: NavToggles,
  pathname: string,
  key: string,
  open: boolean,
): NavToggles => ({
  pathname,
  open: { ...currentNavToggles(toggles, pathname), [key]: open },
});

/**
 * Is `group` open? The route decides by default — a group holding the active
 * link starts open, at every depth, so the entry for the page you are on is
 * always visible — and an explicit toggle made on this route wins.
 */
export const isNavGroupOpen = (
  group: NavItem,
  key: string,
  activeHref: string | null,
  toggles: Readonly<Record<string, boolean>>,
): boolean =>
  toggles[key] ?? (activeHref !== null && leafHrefs(group).includes(activeHref));

/**
 * The Engineer → Security screens, in nav order. Exported so the Engineer
 * console page groups its cards off this same list rather than keeping a second,
 * drifting idea of what "Security" means.
 */
export const ENGINEER_SECURITY_HREFS: readonly string[] = (() => {
  const engineer = NAV.find((i) => i.label === "Engineer");
  const security = engineer?.children?.find((c) => c.label === "Security");
  return security ? leafHrefs(security) : [];
})();

/**
 * Role- and capability-filtered nav. A group keeps only the children the user
 * may see and is dropped entirely if none remain — recursively, so an emptied
 * nested group takes itself out of its parent. `canVocab` drives the Vocabulary
 * item independently of the role string; `capabilities` is the effective
 * capability list from `GET /auth/context` and drives every item carrying a
 * `capability` code (fa-web-api #379).
 *
 * `capabilities` defaults to empty, which HIDES capability-gated items. That is
 * the safe default and matches engineer preview-as-role, where we hold the
 * engineer's own capabilities and cannot know the previewed role's.
 */
export function getVisibleNav(
  role: string,
  canVocab: boolean,
  capabilities: readonly string[] = [],
): NavItem[] {
  const isSuperAdmin = role === ROLE.ENGINEER || role === ROLE.SUPER_ADMIN;
  const isEngineer = role === ROLE.ENGINEER;
  const isViewOnly = role === ROLE.VIEW_ONLY;

  const canSee = (n: NavItem) =>
    (!n.superAdminOnly || isSuperAdmin) &&
    (!n.capability || hasCapability(capabilities, n.capability)) &&
    (!n.anyCapability ||
      n.anyCapability.some((c) => hasCapability(capabilities, c))) &&
    (!n.engineerOnly || isEngineer) &&
    (!n.vocabOnly || canVocab) &&
    (!n.hideViewOnly || !isViewOnly);

  const visible = (item: NavItem): NavItem[] => {
    if (!canSee(item)) return [];
    if (!item.children) return [item];
    const children = item.children.flatMap(visible);
    return children.length ? [{ ...item, children }] : [];
  };

  return NAV.flatMap(visible);
}
