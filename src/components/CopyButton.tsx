import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { classNames, copyText } from '../lib/text';

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  className?: string;
  tone?: 'light' | 'dark' | 'ghost';
}

const TONES: Record<NonNullable<CopyButtonProps['tone']>, string> = {
  light:
    'border border-slate-200 bg-white text-slate-600 hover:border-spring/40 hover:text-spring hover:shadow-sm',
  dark: 'border border-white/20 bg-white/10 text-slate-200 hover:bg-white/20 hover:text-white',
  ghost: 'text-slate-500 hover:bg-slate-100 hover:text-slate-800',
};

export default function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  iconOnly = false,
  className,
  tone = 'light',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const handleCopy = async () => {
    const success = await copyText(value);
    if (!success) return;
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      title={copied ? copiedLabel : label}
      className={classNames(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all',
        iconOnly ? 'h-8 w-8' : 'px-2.5 py-1.5',
        TONES[tone],
        className,
      )}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {!iconOnly && <span>{copied ? copiedLabel : label}</span>}
    </button>
  );
}
