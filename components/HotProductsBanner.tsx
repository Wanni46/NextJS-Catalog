'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle, Eye, Flame, Tag } from 'lucide-react';
import { Product } from '@/types';
import BadgePill from './BadgePill';

interface Props {
    products: Product[];
    whatsappNumber?: string;
}

export default function HotProductsBanner({ products, whatsappNumber = '94771234567' }: Props) {
    if (!products || products.length === 0) return null;

    const [featured, ...rest] = products;

    const waLink = (p: Product) =>
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            `Hi! I'm interested in: *${p.name}* (ID: ${p.id})`
        )}`;

    const fireWA = (p: Product) => {
        fetch(`/api/popularity/${p.id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'whatsapp' }),
        }).catch(() => { });
    };

    return (
        <section className="hero-gradient py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Heading */}
                <div className="flex items-center gap-3 mb-8 animate-fade-up">
                    <div className="w-9 h-9 rounded-xl bg-red-500/20 flex items-center justify-center">
                        <Flame className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-surface-50">Hot Products</h2>
                        <p className="text-sm text-surface-500">Most popular picks right now</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Featured card (large) */}
                    <div className="lg:col-span-2 relative group rounded-2xl overflow-hidden bg-surface-800 aspect-[16/9] lg:aspect-auto lg:min-h-[360px] cursor-pointer animate-fade-up delay-100">
                        {featured.images?.[0] ? (
                            <Image
                                src={featured.images[0]}
                                alt={featured.name}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                                sizes="(max-width: 1024px) 100vw, 66vw"
                                priority
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <Tag className="w-16 h-16 text-surface-600" />
                            </div>
                        )}
                        {/* Gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-surface-950/95 via-surface-950/40 to-transparent" />

                        {/* Content */}
                        <div className="absolute bottom-0 left-0 right-0 p-6">
                            <div className="flex flex-wrap gap-1.5 mb-3">
                                {featured.badges?.map((b) => <BadgePill key={b} badge={b} size="md" />)}
                            </div>
                            <h3 className="text-xl sm:text-2xl font-bold text-surface-50 mb-1 line-clamp-2">
                                {featured.name}
                            </h3>
                            <p className="text-surface-400 text-sm mb-4 line-clamp-2">{featured.description}</p>
                            <div className="flex items-center justify-between">
                                <span className="text-2xl font-bold text-brand-400">
                                    {Number(featured.price).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                                </span>
                                <div className="flex gap-2">
                                    <Link href={`/products/${featured.id}`} className="btn-ghost py-2 px-4 text-xs">
                                        <Eye className="w-3.5 h-3.5" /> View
                                    </Link>
                                    <a
                                        href={waLink(featured)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => fireWA(featured)}
                                        className="flex items-center gap-1.5 py-2 px-4 rounded-xl bg-green-600 hover:bg-green-500 text-white text-xs font-semibold transition-colors"
                                    >
                                        <MessageCircle className="w-3.5 h-3.5" /> Order
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Side cards (up to 2) */}
                    <div className="flex flex-col gap-4 animate-fade-up delay-200">
                        {rest.slice(0, 2).map((product) => (
                            <div key={product.id} className="group relative rounded-2xl overflow-hidden bg-surface-800 flex-1 min-h-[160px]">
                                {product.images?.[0] ? (
                                    <Image
                                        src={product.images[0]}
                                        alt={product.name}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        sizes="(max-width: 1024px) 100vw, 33vw"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Tag className="w-8 h-8 text-surface-600" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-surface-950/90 via-surface-950/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-4">
                                    <div className="flex gap-1 mb-1">
                                        {product.badges?.slice(0, 1).map((b) => <BadgePill key={b} badge={b} size="sm" />)}
                                    </div>
                                    <h4 className="text-sm font-semibold text-surface-50 line-clamp-1 mb-2">{product.name}</h4>
                                    <div className="flex items-center justify-between">
                                        <span className="text-brand-400 font-bold text-sm">
                                            {Number(product.price).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                                        </span>
                                        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Link href={`/products/${product.id}`} className="p-1.5 rounded-lg bg-surface-800 text-surface-200 hover:bg-surface-700">
                                                <Eye className="w-3.5 h-3.5" />
                                            </Link>
                                            <a href={waLink(product)} target="_blank" rel="noopener noreferrer" onClick={() => fireWA(product)} className="p-1.5 rounded-lg bg-green-700 text-white hover:bg-green-600">
                                                <MessageCircle className="w-3.5 h-3.5" />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
