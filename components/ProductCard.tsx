'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle, Eye, Tag } from 'lucide-react';
import { Product } from '@/types';
import BadgePill from './BadgePill';

interface Props {
    product: Product;
    whatsappNumber?: string;
    onWhatsAppClick?: (id: string) => void;
}

export default function ProductCard({ product, whatsappNumber = '94771234567', onWhatsAppClick }: Props) {
    const mainImage = product.images?.[0];
    const whatsappMsg = encodeURIComponent(
        `Hi! I'm interested in: *${product.name}* (ID: ${product.id})`
    );
    const waLink = `https://wa.me/${whatsappNumber}?text=${whatsappMsg}`;

    const handleWhatsApp = () => {
        onWhatsAppClick?.(product.id);
        fetch(`/api/popularity/${product.id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'whatsapp' }),
        }).catch(() => { });
    };

    return (
        <div className="group elevated-card overflow-hidden hover:border-surface-600 hover:-translate-y-1 transition-all duration-300 flex flex-col">
            {/* Image */}
            <div className="relative overflow-hidden bg-surface-800 aspect-square">
                {mainImage ? (
                    <Image
                        src={mainImage}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Tag className="w-10 h-10 text-surface-600" />
                    </div>
                )}

                {/* Badges overlay */}
                {product.badges && product.badges.length > 0 && (
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {product.badges.slice(0, 2).map((b) => (
                            <BadgePill key={b} badge={b} size="sm" />
                        ))}
                    </div>
                )}

                {/* Quick view overlay */}
                <div className="absolute inset-0 bg-surface-950/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Link
                        href={`/products/${product.id}`}
                        className="btn-ghost text-xs py-2 px-4 bg-surface-900/90"
                    >
                        <Eye className="w-3.5 h-3.5" /> Quick View
                    </Link>
                </div>
            </div>

            {/* Content */}
            <div className="flex flex-col flex-1 p-4 gap-3">
                <div>
                    <p className="text-[11px] text-surface-500 uppercase tracking-widest font-semibold mb-1">
                        {product.category}
                    </p>
                    <h3 className="font-semibold text-surface-50 text-sm leading-snug line-clamp-2 group-hover:text-brand-300 transition-colors">
                        {product.name}
                    </h3>
                </div>

                <div className="flex items-center justify-between mt-auto">
                    <span className="text-xl font-bold text-brand-400">
                        {Number(product.price).toLocaleString('en-US', {
                            style: 'currency',
                            currency: 'USD',
                            minimumFractionDigits: 2,
                        })}
                    </span>
                    {product.popularity > 0 && (
                        <span className="text-[11px] text-surface-500">
                            {product.popularity} pts
                        </span>
                    )}
                </div>

                {/* Action buttons */}
                <div className="flex gap-2">
                    <Link
                        href={`/products/${product.id}`}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-surface-700 hover:bg-surface-600 text-surface-200 transition-colors"
                    >
                        <Eye className="w-3.5 h-3.5" /> View
                    </Link>
                    <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleWhatsApp}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-green-600 hover:bg-green-500 text-white transition-colors shadow-sm shadow-green-900/30"
                    >
                        <MessageCircle className="w-3.5 h-3.5" /> Order
                    </a>
                </div>
            </div>
        </div>
    );
}
