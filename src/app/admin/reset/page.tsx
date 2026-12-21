import Image from "next/image";
import { Suspense } from "react";
import { ResetForm } from "./ResetForm";

export const metadata = { title: "Choose a new password" };

export default function ResetPage() {
  return (
    <main id="main" className="adm-login">
      <div className="adm-card">
        <Image src="/brand/icon.svg" alt="" width={36} height={36} />
        <h1 className="adm-h1">Choose a new password</h1>
        <Suspense><ResetForm /></Suspense>
      </div>
    </main>
  );
}
