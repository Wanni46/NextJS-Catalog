import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
    title: 'Catalog – Premium Products',
    description: 'Browse our curated catalog of premium products. Find what you love and order instantly via WhatsApp.',
    keywords: ['catalog', 'products', 'shop', 'order'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} font-sans min-h-screen bg-surface-950 text-surface-50 antialiased`}>
                <Navbar />
                <main className="pt-16">{children}</main>
                <footer className="mt-24 border-t border-surface-800 py-10 px-6 text-center text-surface-500 text-sm">
                    <p>© {new Date().getFullYear()} Catalog. All rights reserved.</p>
                </footer>
            </body>
        </html>
    );
}
