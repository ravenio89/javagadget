import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { NavLinkItem } from "@/lib/storefront-settings.schema";

export const adminInput =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/20";

export const adminTextarea =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring/20";

export function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 border-b border-border pb-4">
        <h2 className="font-display text-base font-bold text-foreground">{title}</h2>
        {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-foreground">
        {label}
      </label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-background/60 px-3.5 py-2.5 transition-colors hover:bg-secondary/50">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground">{label}</span>
        {description && <span className="block text-xs text-muted-foreground">{description}</span>}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 shrink-0 accent-primary"
      />
    </label>
  );
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#1b2234";
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-foreground">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`Pilih warna ${label}`}
          className="h-10 w-11 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#1b2234"
          className={adminInput}
        />
      </div>
    </div>
  );
}

export function LinkListEditor({
  items,
  onChange,
  addLabel = "Tambah link",
  maxItems = 12,
}: {
  items: NavLinkItem[];
  onChange: (next: NavLinkItem[]) => void;
  addLabel?: string;
  maxItems?: number;
}) {
  function updateItem(idx: number, patch: Partial<NavLinkItem>) {
    onChange(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  }

  function moveItem(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    if (!moved) return;
    copy.splice(target, 0, moved);
    onChange(copy);
  }

  function removeItem(idx: number) {
    onChange(items.filter((_, i) => i !== idx));
  }

  function addItem() {
    if (items.length >= maxItems) return;
    onChange([
      ...items,
      {
        id: `link-${Date.now()}`,
        label: "Menu Baru",
        href: "/shop",
        newTab: false,
      },
    ]);
  }

  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
          Belum ada tautan navigasi. Klik tombol di bawah untuk menambahkan.
        </p>
      )}
      {items.map((item, idx) => (
        <div
          key={item.id}
          className="grid gap-2.5 rounded-lg border border-border bg-background/60 p-3 sm:grid-cols-[1fr_1.2fr_auto]"
        >
          <input
            type="text"
            value={item.label}
            onChange={(e) => updateItem(idx, { label: e.target.value })}
            placeholder="Label menu"
            aria-label={`Label tautan ${idx + 1}`}
            className={adminInput}
          />
          <input
            type="text"
            value={item.href}
            onChange={(e) => updateItem(idx, { href: e.target.value })}
            placeholder="/shop atau https://..."
            aria-label={`URL tautan ${idx + 1}`}
            className={adminInput}
          />
          <div className="flex items-center gap-1.5">
            <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={item.newTab}
                onChange={(e) => updateItem(idx, { newTab: e.target.checked })}
                className="h-3.5 w-3.5 accent-primary"
              />
              Tab baru
            </label>
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => moveItem(idx, -1)}
              aria-label="Naikkan urutan"
              className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-border hover:bg-secondary disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={idx === items.length - 1}
              onClick={() => moveItem(idx, 1)}
              aria-label="Turunkan urutan"
              className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-border hover:bg-secondary disabled:opacity-40"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => removeItem(idx)}
              aria-label="Hapus tautan"
              className="inline-flex h-10 w-9 items-center justify-center rounded-lg border border-border text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        disabled={items.length >= maxItems}
        onClick={addItem}
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3.5 text-xs font-semibold hover:bg-secondary disabled:opacity-40"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        {addLabel}
      </button>
    </div>
  );
}
