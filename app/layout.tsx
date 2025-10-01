import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Prefect Workflow Generator",
    description: "AI-powered Prefect workflow generator with automated sandbox deployment",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased">
                {children}
            </body>
        </html>
    );
}

