import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import type { UniqueSeasonOption } from '../../store';

interface SeasonComboboxProps {
  value: string;
  onChange: (value: string, matchedOption?: UniqueSeasonOption) => void;
  options: UniqueSeasonOption[];
  placeholder?: string;
  required?: boolean;
  id?: string;
  ariaLabel?: string;
}

interface MenuCoords {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
}

/**
 * Editable dropdown/combobox for quick season selection (sorted newest -> oldest).
 * Displays all save seasons when opened even if the latest season is pre-filled,
 * while still allowing full free-text input for custom labels.
 */
export function SeasonCombobox({
  value,
  onChange,
  options,
  placeholder = 'VD: Mùa 3 (2028/29)',
  required = false,
  id,
  ariaLabel,
}: SeasonComboboxProps) {
  const [open, setOpen] = useState(false);
  const [isTypingQuery, setIsTypingQuery] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updateCoords = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < 220 && rect.top > spaceBelow;
    setCoords({
      top: openUpward ? rect.top - 4 : rect.bottom + 4,
      left: rect.left,
      width: rect.width,
      openUpward,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updateCoords();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        containerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
      setIsTypingQuery(false);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        setIsTypingQuery(false);
      }
    };

    const handleViewportChange = () => updateCoords();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open, updateCoords]);

  const visibleOptions = useMemo(() => {
    if (!isTypingQuery) return options;
    const q = value.trim().toLowerCase();
    if (!q) return options;
    const exactMatch = options.some(
      (opt) => opt.seasonLabel.toLowerCase() === q
    );
    if (exactMatch) return options;
    const filtered = options.filter(
      (opt) =>
        opt.seasonLabel.toLowerCase().includes(q) ||
        opt.clubs.some((c) => c.toLowerCase().includes(q))
    );
    return filtered.length > 0 ? filtered : options;
  }, [options, value, isTypingQuery]);

  const handleSelectOption = (opt: UniqueSeasonOption) => {
    onChange(opt.seasonLabel, opt);
    setOpen(false);
    setIsTypingQuery(false);
  };

  const hasOptions = options.length > 0;

  return (
    <div ref={containerRef} className="relative">
      <input
        id={id}
        type="text"
        required={required}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        autoComplete="off"
        className={`cv-input ${hasOptions ? 'pr-8' : ''}`}
        value={value}
        onFocus={() => {
          if (hasOptions) {
            setIsTypingQuery(false);
            setOpen(true);
          }
        }}
        onClick={() => {
          if (hasOptions) {
            setIsTypingQuery(false);
            setOpen(true);
          }
        }}
        onChange={(e) => {
          const nextVal = e.target.value;
          const matched = options.find(
            (opt) =>
              opt.seasonLabel.toLowerCase() === nextVal.trim().toLowerCase()
          );
          onChange(nextVal, matched);
          if (hasOptions) {
            setIsTypingQuery(true);
            setOpen(true);
          }
        }}
        placeholder={placeholder}
      />

      {hasOptions && (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            setIsTypingQuery(false);
            setOpen((prev) => !prev);
          }}
          aria-label="Chọn nhanh mùa giải"
          className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-hover hover:text-ink"
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              open ? 'rotate-180 text-accent' : ''
            }`}
          />
        </button>
      )}

      {open &&
        hasOptions &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: coords.width,
              transform: coords.openUpward ? 'translateY(-100%)' : undefined,
            }}
            className="z-[60] max-h-56 overflow-y-auto rounded-sm border border-line-strong bg-surface py-1 shadow-[var(--cv-shadow-popover)]"
          >
            <div className="border-b border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-ink-muted">
              Chọn mùa trong save (mới → cũ) hoặc tự gõ
            </div>
            {visibleOptions.map((opt) => {
              const selected =
                opt.seasonLabel.toLowerCase() === value.trim().toLowerCase();
              return (
                <button
                  key={opt.seasonLabel}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectOption(opt);
                  }}
                  className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs transition-colors ${
                    selected
                      ? 'bg-accent-soft text-ink font-semibold'
                      : 'text-ink-secondary hover:bg-hover hover:text-ink'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate font-medium text-ink">
                      {opt.seasonLabel}
                    </span>
                    {opt.isCurrent && (
                      <span className="shrink-0 rounded-sm border border-[var(--cv-accent-border)] bg-accent-soft px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-accent">
                        Hiện tại
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {opt.clubs.length > 0 && (
                      <span className="max-w-[120px] truncate text-[11px] text-ink-muted">
                        {opt.clubs.join(' / ')}
                      </span>
                    )}
                    {selected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-accent" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
