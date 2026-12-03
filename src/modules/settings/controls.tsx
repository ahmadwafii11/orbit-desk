import { useEffect, useRef, useState, type ReactNode } from "react";

// Satu baris pengaturan: judul + keterangan di kiri, kontrol di kanan.
export function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="setting-row">
        <div className="setting-row-text">
          <strong>{title}</strong>
          {description && <span>{description}</span>}
        </div>
        <div className="setting-row-control">{children}</div>
      </div>
    </>
  );
}

// Kartu pengelompokan beberapa baris.
export function SettingGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <section className="widget setting-group">
        <p className="widget-label">{title}</p>
        {children}
      </section>
    </>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        className={`toggle${checked ? " is-on" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle-knob" />
      </button>
    </>
  );
}

export interface Choice<T> {
  value: T;
  label: string;
}

// Memilih satu dari beberapa opsi pendek.
export function Segmented<T extends string | number>({
  value,
  choices,
  onChange,
  label,
}: {
  value: T;
  choices: Choice<T>[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <>
      <div className="segmented" role="group" aria-label={label}>
        {choices.map((choice) => (
          <button
            type="button"
            key={String(choice.value)}
            className={choice.value === value ? "is-active" : undefined}
            aria-pressed={choice.value === value}
            onClick={() => onChange(choice.value)}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </>
  );
}

/**
 * Slider yang tampil mulus saat digeser tetapi hanya menyimpan setelah berhenti sebentar (tidak menulis ke disk di setiap gerakan).
 */
export function Slider({
  value,
  min,
  max,
  step,
  onCommit,
  format,
  label,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onCommit: (value: number) => void;
  format: (value: number) => string;
  label: string;
}) {
  const [draft, setDraft] = useState<number | null>(null);
  const timer = useRef(0); // 0 = tidak ada penyimpanan yang tertunda.

  const cancelTimer = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = 0;
  };

  // Perubahan dari jendela lain (atau hasil pembulatan backend) menggantikan draf.
  useEffect(() => {
    if (!timer.current) setDraft(null);
  }, [value]);

  useEffect(() => cancelTimer, []);

  const shown = draft ?? value;

  return (
    <>
      <div className="slider">
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={shown}
          onChange={(event: { target: { value: string } }) => {
            const next = Number(event.target.value);
            setDraft(next);

            cancelTimer();
            timer.current = window.setTimeout(() => {
              timer.current = 0;
              onCommit(next);
            }, 250);
          }}
        />
        <span className="slider-value">{format(shown)}</span>
      </div>
    </>
  );
}