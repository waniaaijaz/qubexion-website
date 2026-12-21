import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main id="main" className="adm-login">
      <div className="adm-card">
        <Image src="/brand/icon.svg" alt="" width={36} height={36} />
        <h1 className="adm-h1">Qubexion admin</h1>
        <p className="muted">Sign in to manage inquiries.</p>
        <Suspense><LoginForm /></Suspense>
      </div>
    </main>
  );
}
