import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  ExternalLink,
  Headphones,
  MessageCircle,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { siteConfig } from "@/config/site.config";
import {
  fastOrders,
  MAX_FAST_ORDERS,
  useFastOrders,
  type FastOrder,
} from "@/lib/fast-orders";
import { formatDate, formatPrice } from "@/lib/format";
import { paymentGatewaysQuery } from "@/lib/queries";
import {
  lookupOrders,
  submitSupportRequest,
  syncFastOrders,
} from "@/lib/store.functions";
import { useStorefrontSettings } from "@/lib/storefront-settings";

type OrderTab = "history" | "payment" | "support";
type SupportSubTab = "contact" | "refund";

const STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu pembayaran",
  processing: "Diproses",
  "on-hold": "Menunggu konfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  refunded: "Dikembalikan",
  failed: "Gagal",
};

const fieldCls =
  "h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-foreground";

export function OrderListsSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const settings = useStorefrontSettings();
  const list = useFastOrders();
  const [tab, setTab] = useState<OrderTab>("history");
  const [selectedNumber, setSelectedNumber] = useState<string>("");
  const [syncing, setSyncing] = useState(false);

  const syncFn = useServerFn(syncFastOrders);
  const { data: gateways = [], isLoading: loadingGateways } = useQuery({
    ...paymentGatewaysQuery(),
    enabled: open && tab === "payment",
  });

  const activeOrder: FastOrder | undefined =
    list.find((o) => o.number === selectedNumber) ?? list[0];

  const handleSync = useCallback(
    async (silent = false) => {
      if (!list.length) return;
      setSyncing(true);
      try {
        const res = await syncFn({
          data: {
            orders: list.slice(0, MAX_FAST_ORDERS).map((o) => ({
              orderNumber: o.number,
              email: o.email,
            })),
          },
        });
        if (res.updates.length > 0) {
          const removed = fastOrders.reconcile(
            res.updates.map((u) => ({
              number: u.number,
              status: u.status,
              total: u.total,
              date: u.date,
              paymentUrl: u.paymentUrl,
              shippingTitle: u.shippingLines.join(", ") || undefined,
              items: u.items,
            })),
          );
          if (removed.length > 0) {
            toast.info(
              `${removed.length} Fast Order (${removed.map((n) => `#${n}`).join(", ")}) selesai/dibatalkan dan otomatis dihapus.`,
            );
          } else if (!silent) {
            toast.success("Status Fast Order diperbarui.");
          }
        }
      } catch {
        if (!silent) toast.error("Gagal menyinkronkan status pesanan.");
      }
      setSyncing(false);
    },
    [list, syncFn],
  );

  // Automatically sync statuses and prune cancelled/completed orders when sheet opens
  useEffect(() => {
    if (open && list.length > 0) {
      void handleSync(true);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const whatsapp = (settings.general.footer.whatsapp || siteConfig.whatsapp || "").replace(/\D/g, "");
  const storeName = settings.general.header.logoText || siteConfig.name;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="top"
        className="mx-auto flex h-[min(85dvh,calc(100dvh-5.5rem))] w-full max-w-none flex-col overflow-hidden md:h-[min(82dvh,680px)] md:max-w-2xl"
      >
        <SheetHeader>
          <SheetTitle>Order Lists</SheetTitle>
        </SheetHeader>

        {/* 3 Main Tabs */}
        <div role="tablist" aria-label="Menu Order Lists" className="grid grid-cols-3 gap-1.5 rounded-2xl bg-secondary p-1">
          {(
            [
              { key: "history", label: "Fast Order", count: list.length, icon: ClipboardList },
              { key: "payment", label: "Pembayaran", count: 0, icon: CreditCard },
              { key: "support", label: "Support", count: 0, icon: Headphones },
            ] as const
          ).map(({ key, label, count, icon: Icon }) => {
            const isActive = tab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setTab(key)}
                className={`flex h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold transition-colors sm:text-sm ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">{label}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive ? "bg-accent text-accent-foreground" : "bg-card text-foreground"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex-1 overflow-y-auto pr-1 pb-4">
          {tab === "history" && (
            <FastOrderHistoryTab
              orders={list}
              selectedNumber={activeOrder?.number ?? ""}
              syncing={syncing}
              onSync={() => void handleSync(false)}
              onSelectForPayment={(num) => {
                setSelectedNumber(num);
                setTab("payment");
              }}
              onClose={() => onOpenChange(false)}
            />
          )}

          {tab === "payment" && (
            <PaymentTab
              orders={list}
              selectedOrder={activeOrder}
              onSelectOrder={setSelectedNumber}
              gateways={gateways}
              loadingGateways={loadingGateways}
              paymentSettings={settings.appearance.payment}
              whatsapp={whatsapp}
              storeName={storeName}
              onGoHistory={() => setTab("history")}
            />
          )}

          {tab === "support" && (
            <SupportTab
              defaultOrderNumber={activeOrder?.number ?? ""}
              defaultEmail={activeOrder?.email ?? ""}
              whatsapp={whatsapp}
              storeName={storeName}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function FastOrderHistoryTab({
  orders,
  selectedNumber,
  syncing,
  onSync,
  onSelectForPayment,
  onClose,
}: {
  orders: FastOrder[];
  selectedNumber: string;
  syncing: boolean;
  onSync: () => void;
  onSelectForPayment: (orderNumber: string) => void;
  onClose: () => void;
}) {
  const lookupFn = useServerFn(lookupOrders);
  const [showAddForm, setShowAddForm] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  async function onAddExisting(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const orderNumber = String(fd.get("orderNumber") ?? "").replace("#", "").trim();
    setAdding(true);
    setAddError("");
    try {
      const r = await lookupFn({ data: { email, orderNumber } });
      const matched = r.ok ? r.orders.find((o) => o.number === orderNumber) ?? r.orders[0] : null;
      if (!matched) {
        setAddError("Pesanan tidak ditemukan atau email tidak cocok.");
      } else if (["completed", "cancelled", "refunded"].includes(matched.status.toLowerCase())) {
        setAddError(`Pesanan #${matched.number} sudah berstatus ${STATUS_LABEL[matched.status] ?? matched.status}.`);
      } else {
        fastOrders.add({
          number: matched.number,
          email,
          status: matched.status,
          total: matched.total,
          date: matched.date,
          paymentUrl: matched.paymentUrl,
          shippingTitle: matched.shippingLines.join(", ") || undefined,
          items: matched.items,
        });
        toast.success(`Pesanan #${matched.number} ditambahkan ke Fast Order History`);
        setShowAddForm(false);
      }
    } catch {
      setAddError("Data tidak valid. Periksa kembali email & nomor pesanan.");
    }
    setAdding(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/55 px-3.5 py-2.5 text-xs">
        <span className="text-muted-foreground">
          Menyimpan hingga <strong className="text-foreground">{MAX_FAST_ORDERS} Fast Order</strong> aktif tanpa login (otomatis terhapus saat Selesai/Cancel).
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 font-semibold text-foreground hover:bg-secondary"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Lacak
          </button>
          {orders.length > 0 && (
            <button
              type="button"
              disabled={syncing}
              onClick={onSync}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 font-semibold text-foreground hover:bg-secondary disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} aria-hidden="true" />
              Cek status
            </button>
          )}
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={onAddExisting} className="space-y-2.5 rounded-xl border border-border bg-background p-3.5">
          <p className="text-xs font-bold text-foreground">Tambahkan Fast Order yang sudah dibuat</p>
          <div className="grid gap-2 sm:grid-cols-[1fr_140px_auto]">
            <input name="email" type="email" required placeholder="Email pemesanan" className={fieldCls} />
            <input name="orderNumber" required placeholder="No. pesanan" className={fieldCls} />
            <button
              type="submit"
              disabled={adding}
              className="h-10 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground disabled:opacity-50"
            >
              {adding ? "Mencari..." : "Simpan"}
            </button>
          </div>
          {addError && <p className="text-xs text-destructive">{addError}</p>}
        </form>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-10 text-center">
          <ClipboardList className="mx-auto h-8 w-8 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-foreground">Belum ada Fast Order aktif</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Pesanan yang Anda buat tanpa login akan tersimpan otomatis di sini (maks. 10 pesanan aktif).
          </p>
          <Link
            to="/shop"
            onClick={onClose}
            className="btn-store mt-5 inline-flex items-center justify-center bg-primary px-5 text-xs font-bold text-primary-foreground"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => {
            const isSelected = order.number === selectedNumber;
            return (
              <li
                key={order.number}
                className={`rounded-2xl border p-4 transition-colors ${
                  isSelected ? "border-foreground bg-background" : "border-border bg-background/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-foreground">#{order.number}</span>
                    <span className="rounded-lg bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-foreground">
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Hapus #${order.number} dari daftar`}
                    onClick={() => fastOrders.remove(order.number)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDate(order.date)}
                  {order.shippingTitle ? ` · ${order.shippingTitle}` : ""}
                </p>

                {order.items.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-border/70 pt-2 text-xs text-foreground">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <li key={idx} className="flex justify-between gap-3">
                        <span className="truncate">
                          {item.quantity}× {item.name}
                        </span>
                        <span className="shrink-0 font-medium">{formatPrice(item.total)}</span>
                      </li>
                    ))}
                    {order.items.length > 3 && (
                      <li className="text-[11px] text-muted-foreground">+{order.items.length - 3} produk lainnya</li>
                    )}
                  </ul>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                  <span className="font-display text-sm font-bold text-foreground">{formatPrice(order.total)}</span>
                  <button
                    type="button"
                    onClick={() => onSelectForPayment(order.number)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-bold text-primary-foreground hover:opacity-90"
                  >
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    Lihat Pembayaran
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function PaymentTab({
  orders,
  selectedOrder,
  onSelectOrder,
  gateways,
  loadingGateways,
  paymentSettings,
  whatsapp,
  storeName,
  onGoHistory,
}: {
  orders: FastOrder[];
  selectedOrder: FastOrder | undefined;
  onSelectOrder: (num: string) => void;
  gateways: { id: string; title: string; description: string }[];
  loadingGateways: boolean;
  paymentSettings: ReturnType<typeof useStorefrontSettings>["appearance"]["payment"];
  whatsapp: string;
  storeName: string;
  onGoHistory: () => void;
}) {
  if (!selectedOrder) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-background/60 px-6 py-10 text-center">
        <CreditCard className="mx-auto h-8 w-8 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-foreground">Belum ada pesanan yang dipilih</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Buat pesanan di keranjang atau tambahkan Fast Order terlebih dahulu untuk melihat detail pembayaran.
        </p>
        <button
          type="button"
          onClick={onGoHistory}
          className="btn-store mt-5 inline-flex items-center justify-center bg-primary px-5 text-xs font-bold text-primary-foreground"
        >
          Buka Fast Order History
        </button>
      </div>
    );
  }

  const waConfirmMsg = `Halo ${storeName}, saya ingin konfirmasi pembayaran untuk Fast Order #${selectedOrder.number} senilai ${formatPrice(selectedOrder.total)}.`;
  const waConfirmUrl = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(waConfirmMsg)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(waConfirmMsg)}`;

  return (
    <div className="space-y-4">
      {orders.length > 1 && (
        <div className="space-y-1.5">
          <label htmlFor="payment-order-select" className="block text-xs font-semibold text-muted-foreground">
            Pilih Order untuk Dibayar
          </label>
          <select
            id="payment-order-select"
            value={selectedOrder.number}
            onChange={(e) => onSelectOrder(e.target.value)}
            className={fieldCls}
          >
            {orders.map((o) => (
              <option key={o.number} value={o.number}>
                #{o.number} - {formatPrice(o.total)} ({STATUS_LABEL[o.status] ?? o.status})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-background p-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display font-bold text-foreground">Order #{selectedOrder.number}</span>
          <span className="rounded-lg bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-foreground">
            {STATUS_LABEL[selectedOrder.status] ?? selectedOrder.status}
          </span>
        </div>
        {selectedOrder.shippingTitle && (
          <p className="mt-1 text-xs text-muted-foreground">Pengiriman: {selectedOrder.shippingTitle}</p>
        )}
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <span className="text-xs text-muted-foreground">Total Tagihan</span>
          <span className="font-display text-lg font-bold text-foreground">{formatPrice(selectedOrder.total)}</span>
        </div>
      </div>

      {/* Active WooCommerce Payment Gateways */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Metode Pembayaran Tersedia
        </p>
        {loadingGateways ? (
          <p className="text-xs text-muted-foreground">Memuat metode pembayaran dari toko...</p>
        ) : gateways.length > 0 ? (
          <ul className="space-y-2">
            {gateways.map((g) => (
              <li key={g.id} className="rounded-xl border border-border bg-background px-3.5 py-2.5">
                <p className="text-sm font-semibold text-foreground">{g.title}</p>
                {g.description && <p className="mt-0.5 text-xs text-muted-foreground">{g.description}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-border bg-background px-3.5 py-3 text-xs text-muted-foreground">
            Metode pembayaran tersedia pada halaman gateway pembayaran resmi {storeName}.
          </p>
        )}
      </div>

      {paymentSettings.instructions && (
        <div className="rounded-xl border border-border bg-secondary/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
          <p className="mb-1 font-bold text-foreground">Instruksi Pembayaran</p>
          <p className="whitespace-pre-line">{paymentSettings.instructions}</p>
        </div>
      )}

      {paymentSettings.bankAccountsNote && (
        <div className="rounded-xl border border-border bg-background p-3.5 text-xs">
          <p className="mb-1 font-bold text-foreground">Rekening Transfer Manual</p>
          <p className="whitespace-pre-line font-medium text-foreground">{paymentSettings.bankAccountsNote}</p>
        </div>
      )}

      <div className="flex flex-col gap-2.5 pt-1">
        {selectedOrder.paymentUrl && (
          <a
            href={selectedOrder.paymentUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-store inline-flex w-full items-center justify-center gap-2 bg-primary px-5 text-sm font-bold text-primary-foreground hover:opacity-90"
          >
            {paymentSettings.payButtonLabel || "Bayar Sekarang"}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        <a
          href={waConfirmUrl}
          target="_blank"
          rel="noreferrer"
          className="btn-store inline-flex w-full items-center justify-center gap-2 bg-accent px-5 text-sm font-bold text-accent-foreground hover:opacity-90"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Konfirmasi Pembayaran via WhatsApp
        </a>
      </div>
    </div>
  );
}

function SupportTab({
  defaultOrderNumber,
  defaultEmail,
  whatsapp,
  storeName,
}: {
  defaultOrderNumber: string;
  defaultEmail: string;
  whatsapp: string;
  storeName: string;
}) {
  const submitFn = useServerFn(submitSupportRequest);
  const [subTab, setSubTab] = useState<SupportSubTab>("contact");
  const [busy, setBusy] = useState(false);
  const [ticketResult, setTicketResult] = useState<{ ticketId: string; syncedToOrder: boolean } | null>(null);

  const waSupportText = defaultOrderNumber
    ? `Halo Support ${storeName}, saya butuh bantuan terkait kendala pembayaran untuk pesanan #${defaultOrderNumber}.`
    : `Halo Support ${storeName}, saya butuh bantuan terkait kendala pembayaran pesanan.`;
  const waSupportUrl = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(waSupportText)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(waSupportText)}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const g = (k: string) => String(fd.get(k) ?? "").trim();

    setBusy(true);
    setTicketResult(null);
    try {
      const res = await submitFn({
        data: {
          type: subTab,
          name: g("name"),
          email: g("email"),
          orderNumber: g("orderNumber") || undefined,
          subject: subTab === "refund" ? `Pengajuan Refund: ${g("reason")}` : g("subject"),
          message: g("message"),
          ...(subTab === "refund"
            ? {
                bankName: g("bankName") || undefined,
                accountNumber: g("accountNumber") || undefined,
                accountHolder: g("accountHolder") || undefined,
              }
            : {}),
        },
      });
      if (res.ok) {
        setTicketResult({ ticketId: res.ticketId, syncedToOrder: res.syncedToOrder });
        toast.success(`Laporan berhasil dikirim (${res.ticketId})`);
        form.reset();
      }
    } catch {
      toast.error("Gagal mengirim formulir. Periksa kembali isian Anda.");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-4">
      {/* 1. Direct WhatsApp Chat Support */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/50 p-4">
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground">WhatsApp Chat Support</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Respon cepat untuk kendala transfer, verifikasi pembayaran, atau perubahan pengiriman.
          </p>
        </div>
        <a
          href={waSupportUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-accent px-4 text-xs font-bold text-white hover:opacity-90"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Chat WhatsApp
        </a>
      </div>

      {/* Sub-tabs: Kontak Form vs Refund Form */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-secondary p-1">
        <button
          type="button"
          onClick={() => {
            setSubTab("contact");
            setTicketResult(null);
          }}
          className={`h-9 rounded-lg text-xs font-bold transition-colors ${
            subTab === "contact" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Kontak Form
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab("refund");
            setTicketResult(null);
          }}
          className={`h-9 rounded-lg text-xs font-bold transition-colors ${
            subTab === "refund" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Refund Form
        </button>
      </div>

      {ticketResult && (
        <div className="flex items-start gap-2.5 rounded-xl border border-success/40 bg-success/10 p-3.5 text-xs text-foreground">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <div>
            <p className="font-bold">Tiket {ticketResult.ticketId} berhasil dicatat</p>
            <p className="mt-0.5 text-muted-foreground">
              {ticketResult.syncedToOrder
                ? "Laporan Anda sudah langsung dilampirkan ke catatan pesanan admin WooCommerce."
                : "Tim support kami akan segera meninjau laporan Anda melalui email atau WhatsApp."}
            </p>
          </div>
        </div>
      )}

      <form key={subTab} onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-border bg-background p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="name" required placeholder="Nama lengkap" className={fieldCls} />
          <input
            name="email"
            type="email"
            required
            defaultValue={defaultEmail}
            placeholder="Email pemesanan"
            className={fieldCls}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            name="orderNumber"
            required={subTab === "refund"}
            defaultValue={defaultOrderNumber}
            placeholder={subTab === "refund" ? "No. Pesanan (wajib)" : "No. Pesanan (opsional)"}
            className={fieldCls}
          />
          {subTab === "contact" ? (
            <input
              name="subject"
              required
              placeholder="Kendala (mis. Transfer belum terverifikasi)"
              className={fieldCls}
            />
          ) : (
            <select name="reason" required className={fieldCls} defaultValue="Pembayaran ganda">
              <option value="Pembayaran ganda">Pembayaran ganda</option>
              <option value="Stok produk habis">Stok produk habis</option>
              <option value="Pembatalan pesanan">Pembatalan pesanan</option>
              <option value="Nominal transfer berlebih">Nominal transfer berlebih</option>
              <option value="Kendala lainnya">Kendala lainnya</option>
            </select>
          )}
        </div>

        {subTab === "refund" && (
          <div className="grid gap-3 sm:grid-cols-3">
            <input name="bankName" required placeholder="Bank / E-Wallet" className={fieldCls} />
            <input name="accountNumber" required placeholder="No. Rekening / HP" className={fieldCls} />
            <input name="accountHolder" required placeholder="Atas nama rekening" className={fieldCls} />
          </div>
        )}

        <textarea
          name="message"
          required
          rows={3}
          placeholder={
            subTab === "refund"
              ? "Jelaskan detail transaksi, tanggal transfer, dan nominal refund..."
              : "Jelaskan kendala pembayaran yang Anda alami..."
          }
          className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-foreground"
        />

        <button
          type="submit"
          disabled={busy}
          className="btn-store w-full bg-primary px-5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy
            ? "Mengirim..."
            : subTab === "refund"
              ? "Ajukan Permintaan Refund"
              : "Kirim Pesan Bantuan"}
        </button>
      </form>
    </div>
  );
}
