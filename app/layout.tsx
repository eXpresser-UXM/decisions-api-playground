import type { Metadata } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import theme from "@/lib/theme";
import { LocaleProvider } from "@/components/Locale";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jev + OpenAI Decisions API Playground",
  description: "Jev と OpenAI Decisions API の判定を並べて比べるデモ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <LocaleProvider>{children}</LocaleProvider>
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
