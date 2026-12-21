import Image from "next/image";
import { ForgotForm } from "./ForgotForm";

export const metadata = { title: "Forgot password" };

export default function ForgotPage() {
  return (
    <main id="main" className="adm-login">
      <div className="adm-card">
        <Image src="/brand/icon.svg" alt="" width={36} height={36} />
        <h1 className="adm-h1">Reset your password</h1>
        <p className="muted">Enter your admin email. If it has an account, we send a link that works for one hour.</p>
        <ForgotForm />
      </div>
    </main>
  );
}
