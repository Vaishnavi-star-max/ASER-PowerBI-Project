import React from 'react';

type Props = {
  title?: string;
  children: React.ReactNode;
  className?: string;
};

export function Card({ title, children, className = '' }: Props) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-4 ${className}`}>
      {title ? <h2 className="text-lg font-semibold text-slate-900 mb-3">{title}</h2> : null}
      {children}
    </section>
  );
}
