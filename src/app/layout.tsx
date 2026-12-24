import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";
import { AuthProvider } from "@/lib/AuthContext";
import ResponsiveTableEnhancer from "@/components/ResponsiveTableEnhancer";

export const metadata: Metadata = {
  title: "Nearlook Enterprise | Service Operations & CRM",
  description: "Enterprise Multi-Tenant Service Operations & CRM Platform. Includes Lead Tracking, Client Bookings & Subscriptions, Encrypted Credentials Vault, Kanban Task Management, Staff Workload, Invoicing, and automated WhatsApp Cloud API triggers.",
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fafbfc] text-slate-900 antialiased selection:bg-orange-500 selection:text-white">
        <AuthProvider>
          <ResponsiveTableEnhancer />
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
