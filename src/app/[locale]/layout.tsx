import { base } from "@/content/site";
import { languages } from "@/content/projects";
import "../site.css";
export function generateStaticParams() {
  return languages.map((locale) => ({ locale }));
}
export const metadata = {
  metadataBase: new URL(base),
  icons: { icon: "/icon.svg" },
};
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')}catch{}",
          }}
        />
        {children}
      </body>
    </html>
  );
}
