"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOut() {
  const router = useRouter();
  return (
    <button type="button" className="btn btn-line adm-sm" onClick={async () => { await authClient.signOut(); router.replace("/admin/login"); router.refresh(); }}>
      Sign out
    </button>
  );
}
