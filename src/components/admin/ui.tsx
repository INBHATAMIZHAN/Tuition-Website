import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/academy";
import { describeError } from "@/lib/admin-data";
import { mediaUrl } from "@/lib/media";

export const inputCls =
  "mt-1 w-full rounded-xl bg-input/60 border border-border px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/60 focus:border-primary";
export const btnPrimary = "btn-knowledge !py-2 !px-5 !text-sm disabled:opacity-60";
export const btnGhost =
  "inline-flex min-h-10 items-center justify-center rounded-full border border-primary/50 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10 transition disabled:opacity-50";
export const btnDanger =
  "inline-flex min-h-10 items-center justify-center rounded-full border border-danger/60 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/10 transition disabled:opacity-50";

export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  hint,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  hint,
  mono = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
  mono?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm text-muted-foreground">{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputCls} ${mono ? "font-mono text-xs" : ""}`}
      />
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="glass-card p-4 sm:p-6 space-y-4">
      <div>
        <h2 className="font-display text-xl text-gold-glow">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

/** Image picker: upload from the device or paste a link. Empty value = use the built-in image. */
export function ImageField({
  label,
  value,
  onChange,
  folder = "site",
  fallbackSrc,
  round = false,
  maxDim = 1600,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: "site" | "students" | "admissions";
  fallbackSrc?: string;
  round?: boolean;
  maxDim?: number;
  hint?: string;
}) {
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const shown = mediaUrl(value) ?? fallbackSrc;

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const { url } = await uploadImage(folder, file, maxDim);
      onChange(url);
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="block">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="mt-1 flex items-start gap-3 rounded-2xl border border-border bg-input/30 p-3">
        <div
          className={`h-20 w-20 shrink-0 overflow-hidden border border-border bg-black/30 ${round ? "rounded-full" : "rounded-xl"}`}
        >
          {shown ? (
            <img src={shown} alt="" className="h-full w-full object-cover object-top" draggable={false} />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">No image</div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnGhost} disabled={busy} onClick={() => input.current?.click()}>
              {busy ? "Uploading…" : "Upload image"}
            </button>
            {value && (
              <button type="button" className={btnDanger} onClick={() => onChange("")}>
                {fallbackSrc ? "Use original" : "Remove"}
              </button>
            )}
          </div>
          <input
            ref={input}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => void pick(e.target.files?.[0])}
          />
          <input
            type="url"
            value={value}
            placeholder="…or paste an image link (https://…)"
            onChange={(e) => onChange(e.target.value.trim())}
            className="w-full rounded-lg bg-input/60 border border-border px-3 py-1.5 text-xs"
          />
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
      </div>
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center gap-3 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-[var(--primary)]" />
      {label}
    </label>
  );
}
