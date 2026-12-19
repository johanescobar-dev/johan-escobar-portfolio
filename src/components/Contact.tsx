"use client";
import { Turnstile } from "@marsidev/react-turnstile";
import { useEffect, useState } from "react";
export function Contact({ es }: { es: boolean }) {
  const [token, set] = useState(""),
    [state, status] = useState(""),
    [key, reset] = useState(0);
  const [siteKey, configure] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/contact", { signal: controller.signal, cache: "no-store" })
      .then(async (res) => {
        if (
          !res.ok ||
          !res.headers.get("content-type")?.includes("application/json")
        )
          return;
        const data = await res.json();
        if (typeof data.siteKey === "string") configure(data.siteKey);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  if (!siteKey) return null;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!token || state === "pending") return;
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
          if (res.status === 429) {
            status(
              es
                ? "Demasiados intentos. Usa el enlace de correo."
                : "Too many attempts. Use the email link.",
            );
            return;
          }
          if (res.status === 400) {
            status(
              es
                ? "Revisa tu nombre, correo y mensaje."
                : "Check your name, email and message.",
            );
            return;
          }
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
        <textarea
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={3000}
        />
      </label>
      <p>
        {es
          ? "Uso estos datos para responder a tu consulta. Cloudflare verifica el envío y Formspree almacena el mensaje y me lo envía por correo."
          : "I use these details to reply. Cloudflare verifies the submission and Formspree stores your message and emails it to me."}
      </p>
      <Turnstile
        key={key}
        siteKey={siteKey}
        onSuccess={set}
        onError={() => {
          set("");
          status(
            es
              ? "No se pudo verificar. Usa el enlace de correo."
              : "Verification failed. Use the email link.",
          );
        }}
        onExpire={() => set("")}
        options={{
          action: "contact",
          size: "flexible",
          language: es ? "es" : "en",
        }}
      />
      <button disabled={!token || state === "pending"}>
        {es ? "Enviar" : "Send"} →
      </button>
      <p role="status">
        {state === "pending" ? (es ? "Enviando…" : "Sending…") : state}
      </p>
    </form>
  );
}
