"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function Login() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [show, setShow] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setProblem("");
    const answer = await signIn("credentials", { username: data.get("username"), password: data.get("password"), redirect: false }).catch(() => null);
    if (answer?.ok) return router.replace("/admin/dashboard");
    setProblem(!answer ? "No connection. Please try again." : answer.error === "TooMany" ? "Too many tries. Please wait 15 minutes." : answer.error === "CredentialsSignin" ? "The username or the password is wrong." : "The server or the database did not answer. Please try again.");
    setBusy(false);
  }

  return (
    <main className="alone a-login">
      <h1>Admin</h1>
      <form className="card form" onSubmit={submit}>
        <label>Username<input name="username" autoComplete="username" required /></label>
        <label>Password<input name="password" type={show ? "text" : "password"} autoComplete="current-password" required /></label>
        <label className="a-check"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />Show the password</label>
        {problem && <p className="problem" role="alert">{problem}</p>}
        <button type="submit" className="btn btn-main" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
      <Link href="/">Back to the portfolio</Link>
    </main>
  );
}
