import Link from "next/link";
export default function Missing() {
  return (
    <main
      style={{
        padding: "10vw",
        fontFamily: "Arial",
        color: "#191a17",
        background: "#f6f4ed",
        minHeight: "100vh",
      }}
    >
      <strong>JE/</strong>
      <h1 style={{ fontSize: "16vw", margin: 0, color: "#b53411" }}>404.</h1>
      <p>Página no encontrada · Page not found</p>
      <Link href="/es/">Inicio</Link>　<Link href="/en/">Home</Link>
    </main>
  );
}
