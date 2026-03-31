import React from 'react';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
};

export function Button({ variant = 'primary', fullWidth, className = '', ...props }: Props) {
  const base =
    'rounded-xl px-4 py-3 text-base font-semibold border focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variantClass =
    variant === 'primary'
      ? 'bg-slate-900 text-white border-slate-900 focus:ring-slate-900'
      : variant === 'danger'
        ? 'bg-red-600 text-white border-red-600 focus:ring-red-600'
        : 'bg-white text-slate-900 border-slate-200 focus:ring-slate-400';

  return (
    <button
      className={`${base} ${variantClass} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    />
  );
}
