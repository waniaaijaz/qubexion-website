// Who may do what in /admin. Checked on the server in every page, action and API route.
// Two roles keep this simple: admins run everything, editors manage content and inquiries.
export type Role = "admin" | "editor";
export type Permission =
  | "leads.read" | "leads.update" | "leads.delete" | "leads.export"
  | "content.edit" | "content.publish" | "media.upload" | "media.delete"
  | "settings.edit" | "users.manage" | "audit.read" | "analytics.read";

const EDITOR: Permission[] = ["leads.read", "leads.update", "leads.export", "content.edit", "content.publish", "media.upload", "analytics.read"];

export function can(role: string | null | undefined, perm: Permission): boolean {
  if (role === "admin") return true;
  if (role === "editor") return EDITOR.includes(perm);
  return false;
}
