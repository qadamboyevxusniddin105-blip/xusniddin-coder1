import React from 'react';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className,
  children,
}) => (
  <div className={cx('rounded-2xl border border-zinc-800 bg-[#12151f] p-5', className)}>{children}</div>
);

type BtnVariant = 'primary' | 'ghost' | 'danger' | 'subtle';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' }
> = ({ variant = 'subtle', size = 'md', className, ...props }) => (
  <button
    type="button"
    {...props}
    className={cx(
      'inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
      size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
      variant === 'primary' && 'bg-[#E2F16D] text-[#111111] hover:bg-[#d4e35c]',
      variant === 'subtle' && 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700',
      variant === 'ghost' && 'text-zinc-300 hover:bg-zinc-800 hover:text-white',
      variant === 'danger' && 'bg-red-500/10 text-red-300 hover:bg-red-500/20',
      className,
    )}
  />
);

export const inputCls =
  'w-full rounded-xl border border-zinc-700 bg-[#0b0e17] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400';

export const Field: React.FC<{
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ label, hint, children, className }) => (
  <label className={cx('block space-y-1.5', className)}>
    <span className="text-xs font-semibold text-zinc-300">{label}</span>
    {children}
    {hint && <span className="block text-[11px] text-zinc-500">{hint}</span>}
  </label>
);

export const Badge: React.FC<{ tone?: 'green' | 'amber' | 'zinc' | 'sky'; children: React.ReactNode }> = ({
  tone = 'zinc',
  children,
}) => (
  <span
    className={cx(
      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
      tone === 'green' && 'bg-emerald-500/15 text-emerald-300',
      tone === 'amber' && 'bg-amber-500/15 text-amber-300',
      tone === 'sky' && 'bg-sky-500/15 text-sky-300',
      tone === 'zinc' && 'bg-zinc-800 text-zinc-300',
    )}
  >
    {children}
  </span>
);

export const Empty: React.FC<{ title: string; text?: string }> = ({ title, text }) => (
  <div className="rounded-2xl border border-dashed border-zinc-800 px-6 py-10 text-center">
    <p className="text-sm font-semibold text-zinc-200">{title}</p>
    {text && <p className="mt-1 text-xs text-zinc-500">{text}</p>}
  </div>
);

export function formatNumber(n: number) {
  return new Intl.NumberFormat('uz-UZ').format(n);
}

export function errorText(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/permission|insufficient/i.test(msg)) {
    return "Ruxsat yo'q. Firestore qoidalari (firestore.rules) Firebase'ga joylanganini tekshiring.";
  }
  if (/offline|unavailable|network/i.test(msg)) {
    return "Internetga ulanib bo'lmadi. Qayta urinib ko'ring.";
  }
  return msg;
}
