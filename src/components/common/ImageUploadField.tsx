import { useRef, useState } from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { compressImageToBase64 } from '../../store';

interface ImageUploadFieldProps {
  label?: string;
  value?: string;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  maxDimension?: number;
}

export function ImageUploadField({
  label = 'Ảnh đại diện / Hình ảnh (URL hoặc tải lên)',
  value,
  onChange,
  placeholder = 'https://... hoặc bấm Tải ảnh',
  maxDimension = 320,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const compressed = await compressImageToBase64(file, maxDimension, 0.82);
      onChange(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi nén ảnh');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-ink-secondary">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-input">
          {value ? (
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-5 w-5 text-ink-muted" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input
            type="text"
            className="cv-input"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value || undefined)}
            placeholder={placeholder}
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="cv-btn cv-btn-secondary py-1 text-xs"
            >
              <Upload className="h-3.5 w-3.5" />
              {busy ? 'Đang nén ảnh...' : 'Tải ảnh (nén base64)'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange(undefined)}
                className="cv-btn cv-btn-ghost py-1 text-xs text-danger hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa ảnh
              </button>
            )}
          </div>
          {error && <p className="text-xs text-danger">{error}</p>}
        </div>
      </div>
    </div>
  );
}
