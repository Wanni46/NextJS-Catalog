'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { LayoutGrid, List, Package } from 'lucide-react';
import { Product } from '@/types';
import ProductCard from '@/components/ProductCard';
import HotProductsBanner from '@/components/HotProductsBanner';
import SearchFilterBar, { Filters } from '@/components/SearchFilterBar';

export default function CatalogPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState<Filters>({
        search: '', category: '', minPrice: '', maxPrice: '', badge: '',
    });
    const [view, setView] = useState<'grid' | 'list'>('grid');

    useEffect(() => {
        fetchProducts();
    }, []);

    async function fetchProducts() {
        setLoading(true);
        try {
            const { products } = await fetch('/api/products').then((r) => r.json());
            setProducts(products || []);
        } catch {
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }

    const categories = useMemo(
        () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
        [products]
    );

    const hotProducts = useMemo(
        () => products.filter((p) => p.badges && p.badges.length > 0).slice(0, 3),
        [products]
    );

    const filtered = useMemo(() => {
        return products.filter((p) => {
            if (filters.search) {
                const q = filters.search.toLowerCase();
                const match =
                    p.name.toLowerCase().includes(q) ||
                    p.category.toLowerCase().includes(q) ||
                    String(p.price).includes(q);
                if (!match) return false;
            }
            if (filters.category && p.category !== filters.category) return false;
            if (filters.minPrice && p.price < parseFloat(filters.minPrice)) return false;
            if (filters.maxPrice && p.price > parseFloat(filters.maxPrice)) return false;
            if (filters.badge && !p.badges?.includes(filters.badge)) return false;
            return true;
        });
    }, [products, filters]);

    const handleFilterChange = useCallback((f: Filters) => setFilters(f), []);

    const hasFilters = Object.values(filters).some(Boolean);

    return (
        <div className="min-h-screen">
            {/* Hot Products hero section */}
            {!hasFilters && hotProducts.length > 0 && (
                <HotProductsBanner products={hotProducts} />
            )}

            {/* Main catalog */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 animate-fade-up">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-surface-50">
                            {hasFilters ? 'Search Results' : 'All Products'}
                        </h1>
                        <p className="text-surface-500 text-sm mt-1">
                            {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setView('grid')}
                            className={`p-2 rounded-lg border transition-colors ${view === 'grid'
                                ? 'bg-brand-500/20 border-brand-500/50 text-brand-400'
                                : 'bg-surface-800 border-surface-700 text-surface-400 hover:text-surface-200'
                                }`}
                            aria-label="Grid view"
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setView('list')}
                            className={`p-2 rounded-lg border transition-colors ${view === 'list'
                                ? 'bg-brand-500/20 border-brand-500/50 text-brand-400'
                                : 'bg-surface-800 border-surface-700 text-surface-400 hover:text-surface-200'
                                }`}
                            aria-label="List view"
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Filter bar */}
                <div className="mb-8 animate-fade-up delay-100">
                    <SearchFilterBar categories={categories} onFilterChange={handleFilterChange} />
                </div>

                {/* Product grid / list */}
                {loading ? (
                    <div className="product-grid">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="rounded-2xl overflow-hidden" style={{ animationDelay: `${i * 60}ms` }}>
                                <div className="skeleton aspect-square" />
                                <div className="p-4 space-y-2">
                                    <div className="skeleton h-3 w-1/3 rounded-full" />
                                    <div className="skeleton h-4 w-3/4 rounded-full" />
                                    <div className="skeleton h-6 w-1/2 rounded-full mt-3" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
                        <Package className="w-16 h-16 text-surface-700 mb-4" />
                        <h2 className="text-lg font-semibold text-surface-400 mb-1">No products found</h2>
                        <p className="text-surface-600 text-sm">Try adjusting your filters or search terms</p>
                    </div>
                ) : view === 'grid' ? (
                    <div className="product-grid">
                        {filtered.map((product, i) => (
                            <div
                                key={product.id}
                                className="animate-fade-up"
                                style={{ animationDelay: `${i * 50}ms` }}
                            >
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {filtered.map((product, i) => (
                            <div
                                key={product.id}
                                className="animate-fade-up elevated-card flex gap-4 p-4 overflow-hidden hover:border-surface-600 transition-all"
                                style={{ animationDelay: `${i * 40}ms` }}
                            >
                                <div className="relative w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden bg-surface-800">
                                    {product.images?.[0] ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Package className="w-6 h-6 text-surface-600" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-[11px] text-surface-500 uppercase tracking-widest">{product.category}</p>
                                            <h3 className="font-semibold text-surface-50 mt-0.5 line-clamp-1">{product.name}</h3>
                                            <p className="text-surface-500 text-xs mt-1 line-clamp-2">{product.description}</p>
                                        </div>
                                        <span className="text-brand-400 font-bold text-lg flex-shrink-0">
                                            ${Number(product.price).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
