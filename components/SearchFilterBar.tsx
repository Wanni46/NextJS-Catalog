'use client';

import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface Props {
    categories: string[];
    onFilterChange: (filters: Filters) => void;
}

export interface Filters {
    search: string;
    category: string;
    minPrice: string;
    maxPrice: string;
    badge: string;
}

const BADGES = ['Hot', 'Trending', 'Popular'];

export default function SearchFilterBar({ categories, onFilterChange }: Props) {
    const [filters, setFilters] = useState<Filters>({
        search: '',
        category: '',
        minPrice: '',
        maxPrice: '',
        badge: '',
    });
    const [showAdvanced, setShowAdvanced] = useState(false);

    const update = (key: keyof Filters, value: string) => {
        const next = { ...filters, [key]: value };
        setFilters(next);
        onFilterChange(next);
    };

    const reset = () => {
        const cleared: Filters = { search: '', category: '', minPrice: '', maxPrice: '', badge: '' };
        setFilters(cleared);
        onFilterChange(cleared);
    };

    const hasActive = Object.values(filters).some(Boolean);

    return (
        <div className="space-y-3">
            {/* Search row */}
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                    <input
                        type="text"
                        placeholder="Search products by name, category, price…"
                        value={filters.search}
                        onChange={(e) => update('search', e.target.value)}
                        className="input-field pl-10"
                        id="search-input"
                    />
                    {filters.search && (
                        <button
                            onClick={() => update('search', '')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-500 hover:text-surface-200"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
                <button
                    onClick={() => setShowAdvanced((p) => !p)}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-150 ${showAdvanced
                            ? 'bg-brand-500/20 border-brand-500/50 text-brand-300'
                            : 'bg-surface-800 border-surface-700 text-surface-300 hover:bg-surface-700'
                        }`}
                    aria-label="Toggle advanced filters"
                >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span className="hidden sm:inline">Filters</span>
                </button>
                {hasActive && (
                    <button
                        onClick={reset}
                        className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-800 border border-surface-700 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                        <X className="w-4 h-4" />
                        <span className="hidden sm:inline">Clear</span>
                    </button>
                )}
            </div>

            {/* Advanced filters */}
            {showAdvanced && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-surface-900/60 border border-surface-800 animate-fade-in">
                    {/* Category */}
                    <div>
                        <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">
                            Category
                        </label>
                        <select
                            value={filters.category}
                            onChange={(e) => update('category', e.target.value)}
                            className="input-field text-sm"
                            id="category-filter"
                        >
                            <option value="">All</option>
                            {categories.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Min price */}
                    <div>
                        <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">
                            Min Price
                        </label>
                        <input
                            type="number"
                            placeholder="0"
                            min="0"
                            value={filters.minPrice}
                            onChange={(e) => update('minPrice', e.target.value)}
                            className="input-field text-sm"
                            id="min-price-filter"
                        />
                    </div>

                    {/* Max price */}
                    <div>
                        <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">
                            Max Price
                        </label>
                        <input
                            type="number"
                            placeholder="∞"
                            min="0"
                            value={filters.maxPrice}
                            onChange={(e) => update('maxPrice', e.target.value)}
                            className="input-field text-sm"
                            id="max-price-filter"
                        />
                    </div>

                    {/* Badge */}
                    <div>
                        <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">
                            Badge
                        </label>
                        <select
                            value={filters.badge}
                            onChange={(e) => update('badge', e.target.value)}
                            className="input-field text-sm"
                            id="badge-filter"
                        >
                            <option value="">Any</option>
                            {BADGES.map((b) => (
                                <option key={b} value={b}>
                                    {b}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}
        </div>
    );
}
