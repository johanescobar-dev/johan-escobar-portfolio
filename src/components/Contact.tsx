"use client";
import { Turnstile } from "@marsidev/react-turnstile";
import { useState } from "react";
export function Contact({ es }: { es: boolean }) {
  const [token, set] = useState(""),
    [state, status] = useState(""),
    [key, reset] = useState(0);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_KEY;
  if (!siteKey) return null;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        status("pending");
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...Object.fromEntries(new FormData(form)),
              token,
            }),
          });
          if (!res.ok || !(await res.json()).accepted) throw Error();
          form.reset();
          status(
            es
              ? "Mensaje aceptado para envío."
              : "Message accepted for delivery.",
          );
        } catch {
          status(
            es
              ? "No se pudo enviar. Inténtalo de nuevo."
              : "Could not send. Please retry.",
          );
        } finally {
          set("");
          reset((k) => k + 1);
        }
      }}
    >
      <label>
        {es ? "Nombre" : "Name"}
        <input
          autoComplete="name"
          name="name"
          required
          minLength={2}
          maxLength={90}
        />
      </label>
      <label>
        Email
        <input
          autoComplete="email"
          type="email"
          name="email"
          required
          maxLength={254}
        />
      </label>
      <label>
        {es ? "Mensaje" : "Message"}
        <textarea name="message" required minLength={10} maxLength={3000} />
      </label>
      <p>
        {es
          ? "Uso estos datos para responder a tu consulta. Cloudflare verifica el envío y Resend procesa el correo."
          : "I use these details to reply. Cloudflare verifies the submission and Resend processes the email."}
      </p>
      <Turnstile
        key={key}
        siteKey={siteKey}
        onSuccess={set}
        onExpire={() => set("")}
        options={{ size: "flexible", language: es ? "es" : "en" }}
      />
      <button disabled={!token || state === "pending"}>
        {es ? "Enviar" : "Send"} →
      </button>
      <p role="status">{state === "pending" ? "…" : state}</p>
    </form>
  );
}
