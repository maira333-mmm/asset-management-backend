/**
 * Button in the Ledgerline style.
 * variant: primary | secondary | ghost | danger | danger-ghost | success
 * size: sm | md | lg     icon: optional icon component shown before the label
 */
const VARIANTS = {
  primary: 'bg-brand text-brand-ink hover:bg-brand-hover shadow-sm',
  secondary: 'bg-surface text-ink border border-field hover:bg-canvas',
  ghost: 'bg-transparent text-brand hover:bg-brand/8',
  danger: 'bg-danger text-white hover:brightness-95 shadow-sm',
  'danger-ghost': 'bg-transparent text-danger hover:bg-danger/8',
  success: 'bg-success text-white hover:brightness-95 shadow-sm',
};

const SIZES = {
  sm: 'h-8 px-3 text-[13px] gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-[15px] gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-lg font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 16 : 18} />}
      {children}
    </button>
  );
}
