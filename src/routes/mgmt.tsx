import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  ExternalLink,
  Image as ImageIcon,
  LayoutTemplate,
  LogOut,
  Menu,
  Package,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  AppearanceGeneralPanel,
  CheckoutSettingsPanel,
  PaymentSettingsPanel,
  ProductSinglePanel,
  SuccessSettingsPanel,
} from "@/components/admin/AppearancePanels";
import { CarouselSettingsPanel } from "@/components/admin/CarouselSettingsPanel";
import {
  FooterSettingsPanel,
  HeaderSettingsPanel,
  SeoSettingsPanel,
} from "@/components/admin/GeneralSettingsPanels";
import { HeroSliderPanel } from "@/components/admin/HeroSliderPanel";
import { adminInput } from "@/components/admin/AdminFormControls";
import { adminAuth, useAdminAuth } from "@/lib/admin-auth";
import {
  loginAdmin,
  resetStorefrontSettings,
  saveStorefrontSettings,
  verifyAdminSession,
} from "@/lib/admin.functions";
import { storefrontSettingsQuery, useStorefrontSettings } from "@/lib/storefront-settings";
import { storefrontSettingsSchema, type StorefrontSettings } from "@/lib/storefront-settings.schema";
import { siteConfig } from "@/config/site.config";

export const Route = createFileRoute("/mgmt")({
  head: () => ({
    meta: [
      { title: `Storefront Admin | ${siteConfig.name}` },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboardPage,
});

type SectionKey =
  | "general-header"
  | "general-footer"
  | "general-seo"
  | "appearance-general"
  | "appearance-product"
  | "appearance-checkout"
  | "appearance-payment"
  | "appearance-success"
  | "hero-slider"
  | "carousel-latest"
  | "carousel-trending"
  | "carousel-bestseller";

type NavGroup = {
  heading: string;
  items: { key: SectionKey; label: string; icon: ReactNode }[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    heading: "General Settings",
    items: [
      { key: "general-header", label: "Header", icon: <LayoutTemplate className="h-4 w-4" aria-hidden="true" /> },
      { key: "general-footer", label: "Footer", icon: <LayoutTemplate className="h-4 w-4 rotate-180" aria-hidden="true" /> },
      { key: "general-seo", label: "SEO Basic", icon: <Search className="h-4 w-4" aria-hidden="true" /> },
    ],
  },
  {
    heading: "Appearance",
    items: [
      { key: "appearance-general", label: "General Theme", icon: <Palette className="h-4 w-4" aria-hidden="true" /> },
      { key: "appearance-product", label: "Product Single", icon: <Package className="h-4 w-4" aria-hidden="true" /> },
      { key: "appearance-checkout", label: "Checkout Page", icon: <ShoppingCart className="h-4 w-4" aria-hidden="true" /> },
      { key: "appearance-payment", label: "Payment Page", icon: <CreditCard className="h-4 w-4" aria-hidden="true" /> },
      { key: "appearance-success", label: "Success Page", icon: <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> },
    ],
  },
  {
    heading: "Hero Slider",
    items: [
      { key: "hero-slider", label: "Hero Slider Settings", icon: <ImageIcon className="h-4 w-4" aria-hidden="true" /> },
    ],
  },
  {
    heading: "Carousel",
    items: [
      { key: "carousel-latest", label: "Latest Products", icon: <Clock className="h-4 w-4" aria-hidden="true" /> },
      { key: "carousel-trending", label: "Trending Products", icon: <TrendingUp className="h-4 w-4" aria-hidden="true" /> },
      { key: "carousel-bestseller", label: "Best Seller Products", icon: <Award className="h-4 w-4" aria-hidden="true" /> },
    ],
  },
];

const SECTION_META: Record<SectionKey, { title: string; group: string }> = {
  "general-header": { group: "General Settings", title: "Header Settings" },
  "general-footer": { group: "General Settings", title: "Footer Settings" },
  "general-seo": { group: "General Settings", title: "SEO Basic, GTM, Analytics & Webmaster" },
  "appearance-general": { group: "Appearance", title: "General: Color Scheme, Typography & Buttons" },
  "appearance-product": { group: "Appearance", title: "Product Single Settings" },
  "appearance-checkout": { group: "Appearance", title: "Checkout Page Settings" },
  "appearance-payment": { group: "Appearance", title: "Payment Page Settings" },
  "appearance-success": { group: "Appearance", title: "Success Page Settings" },
  "hero-slider": { group: "Hero Slider", title: "Hero Slider Settings" },
  "carousel-latest": { group: "Carousel", title: "Latest Products Carousel" },
  "carousel-trending": { group: "Carousel", title: "Trending Products Carousel" },
  "carousel-bestseller": { group: "Carousel", title: "Best Seller Products Carousel" },
};

function AdminLoginGate() {
  const login = useServerFn(loginAdmin);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setForbidden(false);
    try {
      const res = await login({
        data: {
          username: String(fd.get("username") ?? ""),
          password: String(fd.get("password") ?? ""),
        },
      });
      if (!res.ok) {
        setForbidden(res.reason === "forbidden");
        setError(res.message);
      } else {
        adminAuth.signIn({ user: res.user, token: res.token });
        toast.success(`Selamat datang, ${res.user.name}`);
      }
    } catch {
      setError("Gagal memproses login admin.");
    }
    setBusy(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-foreground">Storefront Admin</h1>
            <p className="text-xs text-muted-foreground">{siteConfig.name} Backend Dashboard</p>
          </div>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Masuk menggunakan akun WordPress <strong className="text-foreground">Administrator</strong> di{" "}
          <span className="font-medium text-foreground">{siteConfig.storeUrl}</span> untuk mengatur tampilan dan SEO storefront.
        </p>

        {forbidden && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-xs text-destructive"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-username" className="block text-xs font-semibold text-foreground">
              Username atau Email Admin
            </label>
            <input
              id="admin-username"
              name="username"
              type="text"
              required
              autoComplete="username"
              placeholder="admin@javagadget.com"
              className={adminInput}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-xs font-semibold text-foreground">
              Kata Sandi
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              className={adminInput}
            />
          </div>
          {error && !forbidden && <p className="text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="h-11 w-full rounded-lg bg-primary text-sm font-bold text-primary-foreground transition-opacity hover:opacity-95 disabled:opacity-50"
          >
            {busy ? "Memverifikasi role admin…" : "Masuk ke Dashboard"}
          </button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link to="/" className="text-xs font-medium text-muted-foreground underline hover:text-foreground">
            Kembali ke storefront {siteConfig.name}
          </Link>
        </div>
      </div>
    </div>
  );
}

function SidebarNav({
  active,
  collapsed,
  onSelect,
}: {
  active: SectionKey;
  collapsed: boolean;
  onSelect: (key: SectionKey) => void;
}) {
  return (
    <nav aria-label="Navigasi Pengaturan Storefront" className="space-y-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.heading}>
          {!collapsed && (
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {group.heading}
            </p>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const isCurrent = active === item.key;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    aria-current={isCurrent ? "page" : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    title={collapsed ? item.label : undefined}
                    onClick={() => onSelect(item.key)}
                    className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-sm transition-colors ${
                      collapsed ? "justify-center px-0" : ""
                    } ${
                      isCurrent
                        ? "bg-primary font-semibold text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    {item.icon}
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function AdminDashboardPage() {
  const session = useAdminAuth();
  const initialSettings = useStorefrontSettings();
  const queryClient = useQueryClient();

  const verifySession = useServerFn(verifyAdminSession);
  const saveFn = useServerFn(saveStorefrontSettings);
  const resetFn = useServerFn(resetStorefrontSettings);

  const [verifying, setVerifying] = useState(false);
  const [verifiedToken, setVerifiedToken] = useState<string | null>(null);
  const [active, setActive] = useState<SectionKey>("general-header");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [draft, setDraft] = useState<StorefrontSettings>(initialSettings);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!dirty) setDraft(initialSettings);
  }, [initialSettings, dirty]);

  useEffect(() => {
    let cancelled = false;
    if (!session?.token) {
      setVerifiedToken(null);
      setVerifying(false);
      return;
    }
    if (verifiedToken === session.token) return;

    setVerifying(true);
    void verifySession({ data: { token: session.token } })
      .then((res) => {
        if (cancelled) return;
        if (!res.ok) {
          adminAuth.signOut();
          setVerifiedToken(null);
          toast.error(res.message);
        } else {
          setVerifiedToken(session.token);
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Gagal memverifikasi sesi admin.");
        }
      })
      .finally(() => {
        if (!cancelled) setVerifying(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session?.token, verifiedToken, verifySession]);

  if (!session) {
    return <AdminLoginGate />;
  }

  if (verifying && verifiedToken !== session.token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="text-center">
          <p className="font-display text-base font-bold text-foreground">Memverifikasi sesi Administrator…</p>
          <p className="mt-1 text-xs text-muted-foreground">Memastikan role admin aktif di {siteConfig.storeUrl}</p>
        </div>
      </div>
    );
  }

  function patchDraft(updater: (prev: StorefrontSettings) => StorefrontSettings) {
    setDraft((prev) => updater(prev));
    setDirty(true);
  }

  async function handleSave() {
    if (!session) return;
    const parsed = storefrontSettingsSchema.safeParse(draft);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0];
      toast.error(firstErr ? `${firstErr.path.join(".")}: ${firstErr.message}` : "Periksa kembali isian form.");
      return;
    }

    setSaving(true);
    try {
      const res = await saveFn({ data: { token: session.token, settings: parsed.data } });
      if (!res.ok) {
        if (res.reason === "unauthorized" || res.reason === "forbidden") {
          adminAuth.signOut();
        }
        toast.error(res.message);
      } else {
        setDraft(res.settings);
        setDirty(false);
        queryClient.setQueryData(storefrontSettingsQuery().queryKey, res.settings);
        toast.success("Pengaturan storefront berhasil disimpan dan langsung aktif.");
      }
    } catch {
      toast.error("Gagal menyimpan pengaturan storefront.");
    }
    setSaving(false);
  }

  async function handleReset() {
    if (!session) return;
    if (!window.confirm("Reset seluruh pengaturan storefront ke nilai default?")) return;

    setResetting(true);
    try {
      const res = await resetFn({ data: { token: session.token } });
      if (!res.ok) {
        toast.error(res.message);
      } else {
        setDraft(res.settings);
        setDirty(false);
        queryClient.setQueryData(storefrontSettingsQuery().queryKey, res.settings);
        toast.success("Pengaturan storefront dikembalikan ke default.");
      }
    } catch {
      toast.error("Gagal mereset pengaturan.");
    }
    setResetting(false);
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `storefront-settings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(String(reader.result ?? "{}"));
        const parsed = storefrontSettingsSchema.parse(raw);
        setDraft(parsed);
        setDirty(true);
        toast.success("File JSON berhasil dimuat. Klik Simpan Perubahan untuk menerapkan.");
      } catch {
        toast.error("Format file JSON pengaturan storefront tidak valid.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const meta = SECTION_META[active];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 md:flex ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-3.5">
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-foreground">{siteConfig.name} Admin</p>
              <p className="truncate text-[11px] text-muted-foreground">Storefront CMS</p>
            </div>
          )}
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            onClick={() => setCollapsed((c) => !c)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <SidebarNav active={active} collapsed={collapsed} onSelect={setActive} />
        </div>

        <div className="border-t border-border p-3">
          {!collapsed && (
            <div className="mb-2.5 rounded-lg bg-secondary/60 px-3 py-2">
              <p className="truncate text-xs font-semibold text-foreground">{session.user.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">Role: Administrator</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              adminAuth.signOut();
              toast.success("Sesi admin ditutup.");
            }}
            aria-label={collapsed ? "Keluar" : undefined}
            title={collapsed ? "Keluar" : undefined}
            className={`flex h-10 w-full items-center gap-2 rounded-lg border border-border text-xs font-semibold text-destructive hover:bg-destructive/10 ${
              collapsed ? "justify-center px-0" : "px-3"
            }`}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {!collapsed && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="top" className="flex h-[85dvh] w-full max-w-none flex-col overflow-hidden">
          <SheetHeader>
            <SheetTitle>{siteConfig.name} Admin</SheetTitle>
          </SheetHeader>
          <div className="mt-4 flex-1 overflow-y-auto">
            <SidebarNav
              active={active}
              collapsed={false}
              onSelect={(k) => {
                setActive(k);
                setMobileMenuOpen(false);
              }}
            />
          </div>
          <div className="border-t border-border pt-3">
            <p className="mb-2 text-xs text-muted-foreground">
              Masuk sebagai <strong className="text-foreground">{session.user.name}</strong> (Administrator)
            </p>
            <button
              type="button"
              onClick={() => {
                adminAuth.signOut();
                setMobileMenuOpen(false);
                toast.success("Sesi admin ditutup.");
              }}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border text-xs font-semibold text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" /> Keluar
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi admin"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{meta.group}</p>
              <h1 className="truncate font-display text-base font-bold text-foreground sm:text-lg">{meta.title}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dirty && (
              <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
                Belum disimpan
              </span>
            )}
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold hover:bg-secondary"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Lihat Toko</span>
            </a>
            <button
              type="button"
              onClick={handleExportJson}
              aria-label="Export JSON"
              title="Export pengaturan JSON"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold hover:bg-secondary"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Export</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Import JSON"
              title="Import pengaturan JSON"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold hover:bg-secondary"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Import</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              disabled={resetting}
              onClick={() => void handleReset()}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">Reset</span>
            </button>
            <button
              type="button"
              disabled={saving || !dirty}
              onClick={() => void handleSave()}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-bold text-primary-foreground transition-opacity hover:opacity-95 disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              {saving ? "Menyimpan…" : "Simpan Perubahan"}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {active === "general-header" && <HeaderSettingsPanel settings={draft} onPatch={patchDraft} />}
          {active === "general-footer" && <FooterSettingsPanel settings={draft} onPatch={patchDraft} />}
          {active === "general-seo" && <SeoSettingsPanel settings={draft} onPatch={patchDraft} />}
          {active === "appearance-general" && <AppearanceGeneralPanel settings={draft} onPatch={patchDraft} />}
          {active === "appearance-product" && <ProductSinglePanel settings={draft} onPatch={patchDraft} />}
          {active === "appearance-checkout" && <CheckoutSettingsPanel settings={draft} onPatch={patchDraft} />}
          {active === "appearance-payment" && <PaymentSettingsPanel settings={draft} onPatch={patchDraft} />}
          {active === "appearance-success" && <SuccessSettingsPanel settings={draft} onPatch={patchDraft} />}
          {active === "hero-slider" && <HeroSliderPanel settings={draft} onPatch={patchDraft} />}
          {active === "carousel-latest" && <CarouselSettingsPanel slot="latest" settings={draft} onPatch={patchDraft} />}
          {active === "carousel-trending" && (
            <CarouselSettingsPanel slot="trending" settings={draft} onPatch={patchDraft} />
          )}
          {active === "carousel-bestseller" && (
            <CarouselSettingsPanel slot="bestSeller" settings={draft} onPatch={patchDraft} />
          )}

          {draft.updatedAt && (
            <p className="mt-8 text-xs text-muted-foreground">
              Terakhir diperbarui: {new Date(draft.updatedAt).toLocaleString("id-ID")}
              {draft.updatedBy ? ` oleh ${draft.updatedBy}` : ""}
            </p>
          )}
        </main>
      </div>
    </div>
  );
}
