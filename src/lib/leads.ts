// Lead pipeline labels and rules, shared by admin pages, actions, API routes and tests.
export const STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "WON", "LOST", "ARCHIVED", "SPAM"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = {
  NEW: "New", CONTACTED: "Contacted", QUALIFIED: "Qualified", PROPOSAL: "Proposal sent", WON: "Won", LOST: "Lost", ARCHIVED: "Archived", SPAM: "Spam",
};
export const isStatus = (v: unknown): v is Status => typeof v === "string" && (STATUSES as readonly string[]).includes(v);

// A spam lead can only be restored to New or archived; every other move is allowed.
export function canTransition(from: Status, to: Status): boolean {
  if (from === to) return false;
  if (from === "SPAM") return to === "NEW" || to === "ARCHIVED";
  return true;
}

// Deleting is permanent, so only closed leads can be deleted (and only by admins).
export const DELETABLE: Status[] = ["SPAM", "LOST", "ARCHIVED"];
export const canDelete = (s: Status) => DELETABLE.includes(s);

export const SORTS = { newest: "Newest first", oldest: "Oldest first", name: "Name A to Z", followup: "Follow-up date" } as const;
export type Sort = keyof typeof SORTS;
