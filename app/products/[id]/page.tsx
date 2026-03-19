'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MessageCircle, ArrowLeft, Tag, Eye, Star, Flame, TrendingUp } from 'lucide-react';
import { Product } from '@/types';
import ImageCarousel from '@/components/ImageCarousel';
import BadgePill from '@/components/BadgePill';

export default function ProductDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '94771234567';

    useEffect(() => {
        if (!id) return;

        // Track view
        fetch(`/api/popularity/${id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'view' }),
        }).catch(() => { });

        // Fetch product
        fetch(`/api/products/${id}`)
            .then((r) => {
                if (!r.ok) { setNotFound(true); return null; }
                return r.json();
            })
            .then((data) => {
                if (data?.product) setProduct(data.product);
            })
            .catch(() => setNotFound(true))
            .finally(() => setLoading(false));
    }, [id]);

    const handleWhatsApp = () => {
        fetch(`/api/popularity/${id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'whatsapp' }),
        }).catch(() => { });
    };

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="skeleton aspect-square rounded-2xl" />
                    <div className="space-y-4">
                        <div className="skeleton h-3 w-1/4 rounded-full" />
                        <div className="skeleton h-8 w-3/4 rounded-xl" />
                        <div className="skeleton h-4 w-full rounded-full" />
                        <div className="skeleton h-4 w-2/3 rounded-full" />
                        <div className="skeleton h-10 w-1/3 rounded-xl mt-6" />
                    </div>
                </div>
            </div>
        );
    }

    if (notFound || !product) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 animate-fade-in">
                <Tag className="w-16 h-16 text-surface-700" />
                <h1 className="text-xl font-semibold text-surface-400">Product not found</h1>
                <button onClick={() => router.push('/')} className="btn-ghost">
                    <ArrowLeft className="w-4 h-4" /> Back to Catalog
                </button>
            </div>
        );
    }

    const waMsg = encodeURIComponent(`Hi! I'm interested in: *${product.name}* (ID: ${product.id})`);
    const waLink = `https://wa.me/${whatsappNumber}?text=${waMsg}`;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
            {/* Back */}
            <button
                onClick={() => router.push('/')}
                className="flex items-center gap-2 text-surface-400 hover:text-surface-200 text-sm mb-8 transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                Back to Catalog
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Image carousel */}
                <div className="animate-fade-up">
                    <ImageCarousel images={product.images} alt={product.name} />
                </div>

                {/* Product info */}
                <div className="flex flex-col gap-5 animate-fade-up delay-100">
                    {/* Category + badges */}
                    <div>
                        <p className="text-[11px] text-surface-500 uppercase tracking-widest font-semibold mb-2">
                            {product.category}
                        </p>
                        {product.badges && product.badges.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                                {product.badges.map((b) => <BadgePill key={b} badge={b} size="md" />)}
                            </div>
                        )}
                        <h1 className="text-2xl sm:text-3xl font-bold text-surface-50 leading-snug">
                            {product.name}
                        </h1>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-3">
                        <span className="text-3xl font-bold text-brand-400">
                            {Number(product.price).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                        </span>
                    </div>

                    {/* Description */}
                    {product.description && (
                        <div className="elevated-card p-4 rounded-2xl">
                            <h2 className="text-sm font-semibold text-surface-300 mb-2">Description</h2>
                            <p className="text-surface-400 text-sm leading-relaxed whitespace-pre-wrap">
                                {product.description}
                            </p>
                        </div>
                    )}

                    {/* Popularity stats */}
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { icon: Eye, label: 'Views', value: product.views || 0, color: 'text-blue-400' },
                            { icon: MessageCircle, label: 'Orders', value: product.whatsapp_clicks || 0, color: 'text-green-400' },
                            { icon: Star, label: 'Rating', value: `${product.admin_rating || 0}/10`, color: 'text-yellow-400' },
                        ].map(({ icon: Icon, label, value, color }) => (
                            <div key={label} className="elevated-card p-3 rounded-xl text-center">
                                <Icon className={`w-4 h-4 mx-auto mb-1 ${color}`} />
                                <p className="text-sm font-semibold text-surface-50">{value}</p>
                                <p className="text-[11px] text-surface-500">{label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Popularity score */}
                    {product.popularity > 0 && (
                        <div className="flex items-center gap-2 text-sm text-surface-400">
                            {product.popularity >= 100 ? (
                                <Flame className="w-4 h-4 text-red-400" />
                            ) : (
                                <TrendingUp className="w-4 h-4 text-orange-400" />
                            )}
                            <span>Popularity score: <strong className="text-surface-200">{product.popularity}</strong></span>
                        </div>
                    )}

                    {/* CTA */}
                    <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleWhatsApp}
                        className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-bold text-base transition-all shadow-xl shadow-green-900/30 hover:shadow-green-700/30 hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <MessageCircle className="w-5 h-5" />
                        Order via WhatsApp
                    </a>

                    <p className="text-[11px] text-surface-600 text-center">
                        You&apos;ll be redirected to WhatsApp to complete your order
                    </p>
                </div>
            </div>
        </div>
    );
}
