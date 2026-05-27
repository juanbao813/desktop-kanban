import { useState, useRef, useEffect } from 'react';

interface Props {
  placeholder: string;
  onSubmit: (value: string) => void;
}

export default function AddItemForm({ placeholder, onSubmit }: Props) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      setOpen(false);
      return;
    }
    onSubmit(trimmed);
    setValue('');
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full text-[10px] text-white/30 hover:text-white/60 transition-colors py-1.5 rounded-lg border border-dashed border-white/10 hover:border-white/20"
      >
        + {placeholder}
      </button>
    );
  }

  return (
    <div className="flex gap-1">
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSubmit();
          if (e.key === 'Escape') setOpen(false);
        }}
        onBlur={() => {
          if (!value.trim()) setOpen(false);
        }}
        placeholder={placeholder}
        className="flex-1 bg-white/10 text-white text-[11px] px-2 py-1 rounded outline-none border border-white/10 focus:border-indigo-500/50 placeholder-white/20"
      />
    </div>
  );
}
