import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Link2, Loader2, Trash2 } from 'lucide-react';
import { ArticleImage } from '../types';
import { uploadImage } from '../lib/media';
import { useImageSrc } from '../components/PostImage';
import { Button, cx, errorText, inputCls } from './ui';

const Preview: React.FC<{ src: string }> = ({ src }) => {
  const { url, failed } = useImageSrc(src);
  if (failed) return <div className="flex h-full items-center justify-center text-[11px] text-rose-400">Rasm topilmadi</div>;
  if (!url) return <div className="h-full animate-pulse bg-zinc-800" />;
  return <img src={url} alt="" className="h-full w-full object-cover" />;
};

interface Props {
  images: ArticleImage[];
  onChange: (images: ArticleImage[]) => void;
  /** Only one image (cover) */
  single?: boolean;
  label?: string;
}

/** Upload (compressed, stored in Firestore) or link images, with captions. */
export const ImagePicker: React.FC<Props> = ({ images, onChange, single = false, label = "Rasm qo'shish" }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [urlOpen, setUrlOpen] = useState(false);
  const [url, setUrl] = useState('');

  const add = (list: ArticleImage[]) => onChange(single ? list.slice(-1) : [...images, ...list]);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError('');
    setBusy(true);
    const added: ArticleImage[] = [];
    try {
      for (const f of Array.from(single ? [files[0]] : files)) {
        added.push({ src: await uploadImage(f) });
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      if (added.length) add(added);
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const addUrl = () => {
    const v = url.trim();
    if (!/^https?:\/\/\S+$/i.test(v)) {
      setError("Havola https:// bilan boshlanishi kerak");
      return;
    }
    setError('');
    add([{ src: v }]);
    setUrl('');
    setUrlOpen(false);
  };

  const patch = (i: number, p: Partial<ArticleImage>) =>
    onChange(images.map((img, j) => (j === i ? { ...img, ...p } : img)));
  const move = (i: number, dir: -1 | 1) => {
    const arr = [...images];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    onChange(arr);
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple={!single}
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      {images.map((img, i) => (
        <div key={`${img.src}-${i}`} className="flex gap-3 rounded-xl border border-zinc-800 p-2">
          <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
            <Preview src={img.src} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <input
              className={cx(inputCls, 'py-1.5 text-xs')}
              value={img.caption ?? ''}
              onChange={(e) => patch(i, { caption: e.target.value || undefined })}
              placeholder="Rasm izohi (ixtiyoriy)"
              aria-label="Rasm izohi"
            />
            <div className="flex gap-1">
              {!single && (
                <>
                  <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Rasmni yuqoriga"><ArrowUp className="h-3.5 w-3.5" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Rasmni pastga"><ArrowDown className="h-3.5 w-3.5" /></Button>
                </>
              )}
              <Button size="sm" variant="danger" onClick={() => onChange(images.filter((_, j) => j !== i))} aria-label="Rasmni olib tashlash">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      ))}

      {(!single || images.length === 0) && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" onClick={() => fileRef.current?.click()} disabled={busy}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
            {busy ? 'Yuklanmoqda…' : label}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setUrlOpen((v) => !v)} disabled={busy}>
            <Link2 className="h-3.5 w-3.5" /> Havola orqali
          </Button>
        </div>
      )}
      {single && images.length > 0 && (
        <Button size="sm" variant="ghost" onClick={() => fileRef.current?.click()} disabled={busy}>
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />} Almashtirish
        </Button>
      )}

      {urlOpen && (
        <div className="flex gap-2">
          <input
            className={cx(inputCls, 'py-1.5 text-xs')}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addUrl())}
            placeholder="https://…/rasm.jpg"
            aria-label="Rasm havolasi"
          />
          <Button size="sm" onClick={addUrl}>Qo'shish</Button>
        </div>
      )}
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
};
