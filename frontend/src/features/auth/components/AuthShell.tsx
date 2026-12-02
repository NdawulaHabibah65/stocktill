import { ReactNode } from 'react';
import { Logo } from '../../../shared/ui/Logo';

const points = [
  { title: 'Say the sale', body: '“Two bread and three sugar” goes straight into the cart.' },
  { title: 'Keeps selling offline', body: 'Sales are saved on the device and sync when data returns.' },
  { title: 'Warns before shelves empty', body: 'Low-stock alerts and a daily report, without a spreadsheet.' },
];

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-surface-50 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo tone="light" />
        <div className="max-w-md">
          <h1 className="font-display text-5xl font-bold leading-[1.05] text-white">
            Run the shop from the till, or just say it.
          </h1>
          <ul className="mt-10 space-y-6">
            {points.map((p) => (
              <li key={p.title} className="border-l-2 border-sun-500 pl-4">
                <p className="font-semibold text-white">{p.title}</p>
                <p className="mt-0.5 text-sm text-primary-200">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-primary-300">Point of sale and stock for small shops.</p>
      </aside>

      <main className="flex min-h-screen flex-col px-5 py-8 sm:px-8 lg:min-h-0 lg:justify-center">
        <div className="mx-auto w-full max-w-md">
          <Logo className="mb-8 lg:hidden" />
          <h2 className="font-display text-3xl font-bold text-ink">{title}</h2>
          <p className="mt-1.5 text-surface-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
