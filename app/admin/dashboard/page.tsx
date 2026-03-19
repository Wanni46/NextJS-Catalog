'use client';

import { useEffect, useState, useRef, FormEvent, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus, Pencil, Trash2, Eye, MessageCircle, Star, Save,
    X, Loader2, AlertCircle, Check, Flame, Settings2, BarChart3,
    LogOut, Upload, Package,
} from 'lucide-react';
import { Product, BadgeThreshold } from '@/types';
import BadgePill from '@/components/BadgePill';

// ─── Types ───────────────────────────────────────────────
type Tab = 'products' | 'badges' | 'metrics';

interface ProductForm {
    name: string;
    description: string;
    category: string;
    price: string;
    images: string[];
    admin_rating: string;
}

const EMPTY_FORM: ProductForm = {
    name: '', description: '', category: '', price: '', images: [], admin_rating: '0',
};

// ─── Helpers ─────────────────────────────────────────────
function Toast({ msg, type }: { msg: string; type: 'success' | 'error' }) {
    return (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3.5 rounded-2xl shadow-2xl border text-sm font-medium animate-slide-down ${type === 'success'
            ? 'bg-green-500/20 border-green-500/30 text-green-300'
            : 'bg-red-500/20 border-red-500/30 text-red-300'
            }`}>
            {type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {msg}
        </div>
    );
}

// ─── Main Page ───────────────────────────────────────────
export default function AdminDashboard() {
    const router = useRouter();

    // Global state
    const [products, setProducts] = useState<Product[]>([]);
    const [badgeThresholds, setBadges] = useState<BadgeThreshold[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<Tab>('products');
    const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

    // Product modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [editProduct, setEditProduct] = useState<Product | null>(null);
    const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);
    const [imageUrl, setImageUrl] = useState('');
    const [uploadingImg, setUploadingImg] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    // Badge form
    const [badgeForm, setBadgeForm] = useState<BadgeThreshold[]>([]);
    const [savingBadges, setSavingBadges] = useState(false);

    // ─── Toast helper ──────────────────────────────────────
    const showToast = useCallback((msg: string, type: 'success' | 'error') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    }, []);

    // ─── Load data ─────────────────────────────────────────
    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const [pRes, bRes] = await Promise.all([
                fetch('/api/products'),
                fetch('/api/badges'),
            ]);
            if (pRes.status === 401 || bRes.status === 401) {
                router.push('/admin');
                return;
            }
            const { products } = await pRes.json();
            const { badges } = await bRes.json();
            setProducts(products || []);
            setBadges(badges || []);
            setBadgeForm(badges || []);
        } catch {
            showToast('Failed to load data', 'error');
        } finally {
            setLoading(false);
        }
    }, [router, showToast]);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

    // ─── Logout ────────────────────────────────────────────
    async function handleLogout() {
        await fetch('/api/logout', { method: 'POST' }).catch(() => { });
        router.push('/admin');
    }

    // ─── Open modal ────────────────────────────────────────
    function openAdd() {
        setEditProduct(null);
        setForm(EMPTY_FORM);
        setImageUrl('');
        setModalOpen(true);
    }
    function openEdit(p: Product) {
        setEditProduct(p);
        setForm({
            name: p.name,
            description: p.description || '',
            category: p.category,
            price: String(p.price),
            images: p.images || [],
            admin_rating: String(p.admin_rating ?? 0),
        });
        setImageUrl('');
        setModalOpen(true);
    }

    // ─── Image upload ──────────────────────────────────────
    async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingImg(true);
        try {
            const reader = new FileReader();
            reader.onload = async (ev) => {
                const base64 = ev.target?.result as string;
                const res = await fetch('/api/upload', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image: base64 }),
                });
                if (!res.ok) throw new Error('Upload failed');
                const { url } = await res.json();
                setForm((f) => ({ ...f, images: [...f.images, url] }));
                showToast('Image uploaded', 'success');
            };
            reader.readAsDataURL(file);
        } catch {
            showToast('Image upload failed', 'error');
        } finally {
            setUploadingImg(false);
            if (fileRef.current) fileRef.current.value = '';
        }
    }

    function addImageUrl() {
        if (!imageUrl.trim()) return;
        setForm((f) => ({ ...f, images: [...f.images, imageUrl.trim()] }));
        setImageUrl('');
    }

    function removeImage(idx: number) {
        setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));
    }

    // ─── Save product ──────────────────────────────────────
    async function handleSave(e: FormEvent) {
        e.preventDefault();
        setSaving(true);
        try {
            const body = {
                name: form.name,
                description: form.description,
                category: form.category,
                price: parseFloat(form.price),
                images: form.images,
                admin_rating: parseInt(form.admin_rating),
            };

            const res = editProduct
                ? await fetch(`/api/products/${editProduct.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body),
                })
                : await fetch('/api/products', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body),
                });

            if (!res.ok) throw new Error((await res.json()).error || 'Save failed');
            setModalOpen(false);
            showToast(editProduct ? 'Product updated' : 'Product added', 'success');
            await loadAll();
        } catch (err: unknown) {
            showToast(err instanceof Error ? err.message : 'Save failed', 'error');
        } finally {
            setSaving(false);
        }
    }

    // ─── Delete product ────────────────────────────────────
    async function handleDelete(id: string) {
        if (!confirm('Delete this product?')) return;
        setDeleting(id);
        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Delete failed');
            showToast('Product deleted', 'success');
            await loadAll();
        } catch {
            showToast('Delete failed', 'error');
        } finally {
            setDeleting(null);
        }
    }

    // ─── Save badges ───────────────────────────────────────
    async function handleSaveBadges(e: FormEvent) {
        e.preventDefault();
        setSavingBadges(true);
        try {
            const res = await fetch('/api/badges', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ thresholds: badgeForm }),
            });
            if (!res.ok) throw new Error('Save failed');
            showToast('Badge thresholds saved', 'success');
            await loadAll();
        } catch {
            showToast('Failed to save badges', 'error');
        } finally {
            setSavingBadges(false);
        }
    }

    // ─── Metrics data ──────────────────────────────────────
    const topProducts = [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 10);

    // ─── RENDER ────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-surface-950">
            {/* Header */}
            <div className="bg-surface-950/80 border-b border-surface-800 backdrop-blur-sm sticky top-16 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                    <h1 className="text-lg font-bold text-surface-50">Admin Dashboard</h1>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1.5 text-sm text-surface-400 hover:text-red-400 transition-colors"
                    >
                        <LogOut className="w-4 h-4" /> Logout
                    </button>
                </div>
                {/* Tabs */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 pb-0">
                    {([
                        { key: 'products', label: 'Products', icon: Package },
                        { key: 'badges', label: 'Badges', icon: Settings2 },
                        { key: 'metrics', label: 'Metrics', icon: BarChart3 },
                    ] as { key: Tab; label: string; icon: React.ElementType }[]).map(({ key, label, icon: Icon }) => (
                        <button
                            key={key}
                            onClick={() => setTab(key)}
                            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === key
                                ? 'border-brand-500 text-brand-400'
                                : 'border-transparent text-surface-500 hover:text-surface-300'
                                }`}
                        >
                            <Icon className="w-4 h-4" /> {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {loading ? (
                    <div className="grid gap-4">
                        {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-16 rounded-xl" />)}
                    </div>
                ) : (
                    <>
                        {/* ── PRODUCTS TAB ── */}
                        {tab === 'products' && (
                            <div className="animate-fade-in">
                                <div className="flex items-center justify-between mb-6">
                                    <p className="text-surface-400 text-sm">{products.length} products total</p>
                                    <button id="add-product-btn" onClick={openAdd} className="btn-primary">
                                        <Plus className="w-4 h-4" /> Add Product
                                    </button>
                                </div>

                                {products.length === 0 ? (
                                    <div className="flex flex-col items-center py-20 text-surface-600">
                                        <Package className="w-12 h-12 mb-3" />
                                        <p>No products yet. Add your first one!</p>
                                    </div>
                                ) : (
                                    <div className="elevated-card rounded-2xl overflow-hidden">
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="border-b border-surface-700 text-left">
                                                        <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">Product</th>
                                                        <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">Category</th>
                                                        <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">Price</th>
                                                        <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">Badges</th>
                                                        <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">Score</th>
                                                        <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {products.map((p, i) => (
                                                        <tr
                                                            key={p.id}
                                                            className={`border-b border-surface-800/60 hover:bg-surface-800/40 transition-colors ${i % 2 === 0 ? '' : 'bg-surface-900/30'
                                                                }`}
                                                        >
                                                            <td className="px-4 py-3">
                                                                <div className="flex items-center gap-3">
                                                                    {p.images?.[0] ? (
                                                                        // eslint-disable-next-line @next/next/no-img-element
                                                                        <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                                                                    ) : (
                                                                        <div className="w-10 h-10 rounded-lg bg-surface-700 flex items-center justify-center flex-shrink-0">
                                                                            <Package className="w-4 h-4 text-surface-500" />
                                                                        </div>
                                                                    )}
                                                                    <span className="font-medium text-surface-100 line-clamp-1 max-w-[180px]">{p.name}</span>
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 text-surface-400">{p.category}</td>
                                                            <td className="px-4 py-3 font-semibold text-brand-400">${Number(p.price).toFixed(2)}</td>
                                                            <td className="px-4 py-3">
                                                                <div className="flex flex-wrap gap-1">
                                                                    {p.badges?.length > 0
                                                                        ? p.badges.map(b => <BadgePill key={b} badge={b} />)
                                                                        : <span className="text-surface-600 text-xs">—</span>}
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-3 text-surface-300">{p.popularity}</td>
                                                            <td className="px-4 py-3">
                                                                <div className="flex items-center gap-2">
                                                                    <button
                                                                        onClick={() => openEdit(p)}
                                                                        className="p-1.5 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-brand-500/10 transition-colors"
                                                                        aria-label="Edit product"
                                                                    >
                                                                        <Pencil className="w-4 h-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(p.id)}
                                                                        disabled={deleting === p.id}
                                                                        className="p-1.5 rounded-lg text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                                                                        aria-label="Delete product"
                                                                    >
                                                                        {deleting === p.id
                                                                            ? <Loader2 className="w-4 h-4 animate-spin" />
                                                                            : <Trash2 className="w-4 h-4" />}
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── BADGES TAB ── */}
                        {tab === 'badges' && (
                            <div className="animate-fade-in max-w-lg">
                                <div className="mb-6">
                                    <h2 className="text-lg font-semibold text-surface-50 mb-1">Badge Thresholds</h2>
                                    <p className="text-surface-500 text-sm">
                                        Set popularity score thresholds for each badge. Products exceeding the threshold receive the badge automatically.
                                    </p>
                                </div>

                                <form onSubmit={handleSaveBadges} className="space-y-4">
                                    {badgeForm.map((b, i) => (
                                        <div key={i} className="elevated-card p-5 rounded-2xl flex items-center gap-4">
                                            <div className="flex-1 grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">Badge Name</label>
                                                    <input
                                                        value={b.badge_name}
                                                        onChange={(e) => {
                                                            const next = [...badgeForm];
                                                            next[i] = { ...next[i], badge_name: e.target.value };
                                                            setBadgeForm(next);
                                                        }}
                                                        className="input-field text-sm"
                                                        placeholder="e.g. Hot"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">Min Score</label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={b.min_score}
                                                        onChange={(e) => {
                                                            const next = [...badgeForm];
                                                            next[i] = { ...next[i], min_score: parseInt(e.target.value) || 0 };
                                                            setBadgeForm(next);
                                                        }}
                                                        className="input-field text-sm"
                                                        placeholder="100"
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex flex-col gap-2 items-center">
                                                <BadgePill badge={b.badge_name} size="sm" />
                                                <button
                                                    type="button"
                                                    onClick={() => setBadgeForm((f) => f.filter((_, j) => j !== i))}
                                                    className="text-surface-600 hover:text-red-400 transition-colors"
                                                    aria-label="Remove badge"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={() => setBadgeForm((f) => [...f, { id: '', badge_name: 'New Badge', min_score: 10, color: 'orange' }])}
                                        className="btn-ghost w-full justify-center"
                                    >
                                        <Plus className="w-4 h-4" /> Add Badge
                                    </button>

                                    <button type="submit" disabled={savingBadges} className="btn-primary justify-center w-full mt-2">
                                        {savingBadges ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                        Save Thresholds
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* ── METRICS TAB ── */}
                        {tab === 'metrics' && (
                            <div className="animate-fade-in">
                                <h2 className="text-lg font-semibold text-surface-50 mb-6">Popularity Metrics</h2>
                                <div className="elevated-card rounded-2xl overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-surface-700 text-left">
                                                    <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">Product</th>
                                                    <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">
                                                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> Views</span>
                                                    </th>
                                                    <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">
                                                        <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</span>
                                                    </th>
                                                    <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">
                                                        <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5" /> Rating</span>
                                                    </th>
                                                    <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">
                                                        <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5" /> Score</span>
                                                    </th>
                                                    <th className="px-4 py-3 text-[11px] uppercase tracking-widest text-surface-500 font-semibold">Badges</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {topProducts.map((p, i) => (
                                                    <tr key={p.id} className="border-b border-surface-800/60 hover:bg-surface-800/40 transition-colors">
                                                        <td className="px-4 py-3 font-medium text-surface-100 max-w-[200px]">
                                                            <span className="text-surface-500 mr-2">#{i + 1}</span>
                                                            <span className="line-clamp-1">{p.name}</span>
                                                        </td>
                                                        <td className="px-4 py-3 text-blue-400">{p.views || 0}</td>
                                                        <td className="px-4 py-3 text-green-400">{p.whatsapp_clicks || 0}</td>
                                                        <td className="px-4 py-3 text-yellow-400">{p.admin_rating || 0}/10</td>
                                                        <td className="px-4 py-3 font-bold text-brand-400">{p.popularity}</td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex flex-wrap gap-1">
                                                                {p.badges?.length > 0
                                                                    ? p.badges.map(b => <BadgePill key={b} badge={b} />)
                                                                    : <span className="text-surface-600 text-xs">—</span>}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* ── PRODUCT MODAL ── */}
            {modalOpen && (
                <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
                    <div
                        className="w-full max-w-xl max-h-[90vh] overflow-y-auto elevated-card rounded-3xl animate-scale-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="sticky top-0 bg-surface-800 border-b border-surface-700 px-6 py-4 flex items-center justify-between rounded-t-3xl z-10">
                            <h2 className="text-base font-bold text-surface-50">
                                {editProduct ? 'Edit Product' : 'Add Product'}
                            </h2>
                            <button onClick={() => setModalOpen(false)} className="text-surface-400 hover:text-surface-200">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-5">
                            {/* Name */}
                            <div>
                                <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">Product Name *</label>
                                <input
                                    required
                                    value={form.name}
                                    onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                                    className="input-field"
                                    placeholder="Premium Widget"
                                    id="product-name"
                                />
                            </div>

                            {/* Category + Price */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">Category *</label>
                                    <input
                                        required
                                        value={form.category}
                                        onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                                        className="input-field"
                                        placeholder="Electronics"
                                        id="product-category"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">Price (USD) *</label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.price}
                                        onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))}
                                        className="input-field"
                                        placeholder="29.99"
                                        id="product-price"
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">Description</label>
                                <textarea
                                    rows={4}
                                    value={form.description}
                                    onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                                    className="input-field resize-none"
                                    placeholder="Describe the product…"
                                    id="product-description"
                                />
                            </div>

                            {/* Admin rating */}
                            <div>
                                <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">
                                    Admin Rating (0–10) – affects popularity score
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="10"
                                    value={form.admin_rating}
                                    onChange={(e) => setForm(f => ({ ...f, admin_rating: e.target.value }))}
                                    className="w-full accent-brand-500"
                                    id="product-rating"
                                />
                                <div className="flex justify-between text-xs text-surface-500 mt-1">
                                    <span>0</span>
                                    <span className="text-brand-400 font-bold">{form.admin_rating}</span>
                                    <span>10</span>
                                </div>
                            </div>

                            {/* Images */}
                            <div>
                                <label className="block text-[11px] text-surface-500 uppercase tracking-widest mb-1.5">Images</label>

                                {/* Existing images */}
                                {form.images.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {form.images.map((img, i) => (
                                            <div key={i} className="relative group w-16 h-16 rounded-xl overflow-hidden border border-surface-700">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src={img} alt={`img-${i}`} className="w-full h-full object-cover" />
                                                <button
                                                    type="button"
                                                    onClick={() => removeImage(i)}
                                                    className="absolute inset-0 bg-surface-950/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <X className="w-4 h-4 text-red-400" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* URL input */}
                                <div className="flex gap-2 mb-2">
                                    <input
                                        type="url"
                                        value={imageUrl}
                                        onChange={(e) => setImageUrl(e.target.value)}
                                        placeholder="https://example.com/image.jpg"
                                        className="input-field flex-1 text-sm"
                                        id="image-url-input"
                                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addImageUrl(); } }}
                                    />
                                    <button type="button" onClick={addImageUrl} className="btn-ghost py-2 px-3 text-xs">
                                        Add URL
                                    </button>
                                </div>

                                {/* File upload */}
                                <div>
                                    <input type="file" accept="image/*" ref={fileRef} onChange={handleFileUpload} className="hidden" id="img-file-input" />
                                    <button
                                        type="button"
                                        onClick={() => fileRef.current?.click()}
                                        disabled={uploadingImg}
                                        className="btn-ghost w-full justify-center text-xs py-2"
                                    >
                                        {uploadingImg
                                            ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading…</>
                                            : <><Upload className="w-4 h-4" /> Upload from device</>}
                                    </button>
                                </div>
                            </div>

                            {/* Action buttons */}
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost flex-1 justify-center">
                                    Cancel
                                </button>
                                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center" id="save-product-btn">
                                    {saving
                                        ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                                        : <><Save className="w-4 h-4" /> {editProduct ? 'Update' : 'Create'}</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && <Toast msg={toast.msg} type={toast.type} />}
        </div>
    );
}
