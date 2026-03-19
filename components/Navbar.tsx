'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Lock, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const isAdmin = pathname.startsWith('/admin');

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled
                    ? 'bg-surface-950/90 border-b border-surface-800/80 backdrop-blur-md shadow-2xl'
                    : 'bg-transparent'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:shadow-brand-400/40 transition-shadow">
                            <ShoppingBag className="w-4 h-4 text-white" strokeWidth={2.5} />
                        </div>
                        <span className="text-lg font-bold tracking-tight text-surface-50">
                            Catalog<span className="text-brand-400">.</span>
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden sm:flex items-center gap-1">
                        <Link
                            href="/"
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${pathname === '/'
                                    ? 'bg-surface-800 text-surface-50'
                                    : 'text-surface-400 hover:text-surface-50 hover:bg-surface-800/60'
                                }`}
                        >
                            Catalog
                        </Link>
                        {isAdmin ? (
                            <Link
                                href="/admin/dashboard"
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${pathname === '/admin/dashboard'
                                        ? 'bg-surface-800 text-surface-50'
                                        : 'text-surface-400 hover:text-surface-50 hover:bg-surface-800/60'
                                    }`}
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <Link
                                href="/admin"
                                className="ml-2 flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-surface-400 hover:text-surface-50 hover:bg-surface-800/60 transition-all duration-150"
                            >
                                <Lock className="w-3.5 h-3.5" />
                                Admin
                            </Link>
                        )}
                    </nav>

                    {/* Mobile hamburger */}
                    <button
                        className="sm:hidden p-2 rounded-lg text-surface-400 hover:text-surface-50 hover:bg-surface-800 transition-colors"
                        onClick={() => setMobileOpen((o) => !o)}
                        aria-label="Toggle menu"
                    >
                        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {/* Mobile menu */}
                {mobileOpen && (
                    <div className="sm:hidden pb-4 animate-slide-down">
                        <div className="flex flex-col gap-1 pt-2">
                            <Link
                                href="/"
                                onClick={() => setMobileOpen(false)}
                                className="px-4 py-3 rounded-xl text-sm font-medium text-surface-200 hover:bg-surface-800 transition-colors"
                            >
                                Catalog
                            </Link>
                            <Link
                                href="/admin"
                                onClick={() => setMobileOpen(false)}
                                className="px-4 py-3 rounded-xl text-sm font-medium text-surface-200 hover:bg-surface-800 transition-colors flex items-center gap-2"
                            >
                                <Lock className="w-3.5 h-3.5" /> Admin
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
