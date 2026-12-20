import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Loader2, Music2, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import {
  DEFAULT_MUSIC_SETTINGS,
  MusicSettings,
  Song,
  SongSearchResult,
  deleteSong,
  reorderSongs,
  saveMusicSettings,
  saveSong,
  searchSongs,
  subscribeMusicSettings,
  subscribeSongs,
} from '../lib/music';
import { uploadImage } from '../lib/media';
import { useImageSrc } from '../components/PostImage';
import { MAX_AUDIO_MB, deleteAudio, isAudioRef, uploadAudio } from '../lib/audio';
import { Badge, Button, Card, Empty, Field, errorText, inputCls } from './ui';

const SITE_MUSIC_URL = new URL('./?view=music', window.location.href).toString();

type Draft = { id?: string; title: string; artist: string; cover: string; url: string; audio: string };
const emptyDraft: Draft = { title: '', artist: '', cover: '', url: '', audio: '' };

const isPreviewLink = (u: string) => /itunes\.apple\.com\/|mzstatic\.com\//i.test(u);

/** Short label for where a song plays from. */
function audioKind(audio?: string): { label: string; tone: 'green' | 'sky' | 'zinc' } {
  if (!audio) return { label: 'Avto 30s', tone: 'zinc' };
  if (isAudioRef(audio)) return { label: "To'liq", tone: 'green' };
  if (isPreviewLink(audio)) return { label: '30s', tone: 'sky' };
  return { label: 'Havola', tone: 'green' };
}

/** Cover thumbnail; resolves covers uploaded from the admin ("media:…"). */
const Cover: React.FC<{ src: string; className: string }> = ({ src, className }) => {
  const { url } = useImageSrc(src || undefined);
  return url ? (
    <img src={url} alt="" className={`${className} object-cover`} />
  ) : (
    <div className={`${className} flex items-center justify-center bg-zinc-800 text-zinc-600`}>
      <Music2 className="h-1/3 w-1/3" />
    </div>
  );
};

/** Remove an uploaded file's pieces; failures only leave unused data behind. */
const dropAudio = (ref?: string) => (ref && isAudioRef(ref) ? deleteAudio(ref).catch(() => {}) : Promise.resolve());

export const MusicAdmin: React.FC = () => {
  const [songs, setSongs] = useState<Song[] | null>(null);
  const [settings, setSettings] = useState<MusicSettings>(DEFAULT_MUSIC_SETTINGS);
  const [settingsDraft, setSettingsDraft] = useState<MusicSettings | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [upload, setUpload] = useState<number | null>(null);
  const [coverBusy, setCoverBusy] = useState(false);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SongSearchResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    const onErr = (e: unknown) => setError(errorText(e));
    const u1 = subscribeSongs(setSongs, onErr);
    const u2 = subscribeMusicSettings(setSettings, onErr);
    return () => {
      u1();
      u2();
    };
  }, []);

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(null);
    }
  };

  const nextOrder = () => (songs && songs.length ? Math.max(...songs.map((s) => s.order)) + 1 : 0);

  const doSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const term = query.trim();
    if (!term) return;
    setSearching(true);
    setSearchError('');
    try {
      setResults(await searchSongs(term));
    } catch {
      setSearchError("Qidiruv ishlamadi. Internetni tekshiring yoki qo'shiqni qo'lda qo'shing.");
      setResults(null);
    } finally {
      setSearching(false);
    }
  };

  const isAdded = (r: SongSearchResult) =>
    !!songs?.some(
      (s) => s.title.toLowerCase() === r.title.toLowerCase() && s.artist.toLowerCase() === r.artist.toLowerCase(),
    );

  const addResult = (r: SongSearchResult) =>
    run(`add-${r.cover}`, () => saveSong({ ...r, order: nextOrder() }));

  const move = (i: number, dir: -1 | 1) => {
    if (!songs) return;
    const j = i + dir;
    if (j < 0 || j >= songs.length) return;
    const ids = songs.map((s) => s.id);
    [ids[i], ids[j]] = [ids[j], ids[i]];
    run(`move-${i}`, () => reorderSongs(ids));
  };

  const remove = (s: Song) => {
    if (!window.confirm(`"${s.title}" qo'shig'ini o'chirasizmi?`)) return;
    run(`del-${s.id}`, async () => {
      await deleteSong(s.id);
      await dropAudio(s.audio);
    });
  };

  const saveDraft = () => {
    if (!draft) return;
    if (!draft.title.trim() || !draft.cover.trim()) {
      setError(!draft.title.trim() ? "Qo'shiq nomini yozing." : "Musiqa rasmini qo'shing.");
      return;
    }
    const existing = songs?.find((s) => s.id === draft.id);
    run('draft', async () => {
      await saveSong({ ...draft, order: existing ? existing.order : nextOrder() });
      if (existing?.audio && existing.audio !== draft.audio) await dropAudio(existing.audio);
      setDraft(null);
    });
  };

  const onCoverFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setCoverBusy(true);
    try {
      // 500 px is plenty for a card; small images keep the daily read quota low
      const ref = await uploadImage(file, 500);
      setDraft((d) => (d ? { ...d, cover: ref } : d));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setCoverBusy(false);
    }
  };

  const onAudioFile = async (file: File | undefined) => {
    if (!file || !draft) return;
    setError('');
    setUpload(0);
    try {
      const ref = await uploadAudio(file, setUpload);
      setDraft((d) => {
        // An earlier upload in this same form that was never saved
        if (d && d.audio !== ref && isAudioRef(d.audio) && d.audio !== songs?.find((x) => x.id === d.id)?.audio) dropAudio(d.audio);
        return d ? { ...d, audio: ref } : d;
      });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setUpload(null);
    }
  };

  const sd = settingsDraft ?? settings;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Musiqa</h1>
          <p className="text-sm text-zinc-400">Saytdagi "Music" sahifasida aylanadigan qo'shiqlar</p>
        </div>
        <a
          href={SITE_MUSIC_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-800 px-4 py-2 text-sm font-semibold text-zinc-100 hover:bg-zinc-700"
        >
          <ExternalLink className="h-4 w-4" /> Sahifani ko'rish
        </a>
      </div>

      {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      {/* Search & add */}
      <Card className="space-y-4">
        <h2 className="text-sm font-semibold">Qo'shiq qo'shish</h2>
        <form onSubmit={doSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Qo'shiq yoki ijrochi nomi, masalan: Radiohead Creep"
              className={`${inputCls} pl-10`}
              aria-label="Qo'shiq qidirish"
            />
          </div>
          <Button type="submit" variant="primary" disabled={searching || !query.trim()}>
            {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span className="hidden sm:inline">Qidirish</span>
          </Button>
        </form>
        {searchError && <p className="text-xs text-amber-300">{searchError}</p>}

        {results && (
          results.length === 0 ? (
            <p className="text-sm text-zinc-500">Hech narsa topilmadi.</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {results.map((r) => {
                const added = isAdded(r);
                return (
                  <li key={`${r.cover}-${r.title}`} className="flex items-center gap-3 rounded-xl bg-[#0b0e17] p-2">
                    <img src={r.cover} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-100">{r.title}</p>
                      <p className="truncate text-xs text-zinc-500">{r.artist}</p>
                    </div>
                    <Button
                      size="sm"
                      variant={added ? 'ghost' : 'primary'}
                      disabled={added || busy === `add-${r.cover}`}
                      onClick={() => addResult(r)}
                    >
                      {added ? "Qo'shilgan" : <><Plus className="h-3.5 w-3.5" /> Qo'shish</>}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )
        )}

        <button
          type="button"
          onClick={() => setDraft({ ...emptyDraft })}
          className="text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
        >
          Topilmadimi? Qo'lda qo'shish →
        </button>
      </Card>

      {/* Manual add / edit form */}
      {draft && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{draft.id ? "Qo'shiqni tahrirlash" : "Qo'lda qo'shish"}</h2>
            <Button size="sm" variant="ghost" onClick={() => setDraft(null)} aria-label="Yopish">
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Qo'shiq nomi *">
              <input className={inputCls} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <Field label="Ijrochi">
              <input className={inputCls} value={draft.artist} onChange={(e) => setDraft({ ...draft, artist: e.target.value })} />
            </Field>
          </div>
          <div className="space-y-2">
            <span className="text-xs font-semibold text-zinc-300">Musiqa rasmi *</span>
            <div className="flex items-center gap-4">
              <label
                className={`relative block h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-dashed border-zinc-700 ${coverBusy ? '' : 'cursor-pointer hover:border-zinc-500'}`}
                aria-label="Musiqa rasmini tanlash"
              >
                {draft.cover ? (
                  <Cover src={draft.cover} className="h-full w-full" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-zinc-500">
                    <ImagePlus className="h-7 w-7" />
                  </span>
                )}
                {coverBusy && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <Loader2 className="h-6 w-6 animate-spin text-white" />
                  </span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={coverBusy}
                  onChange={(e) => {
                    onCoverFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
              <div className="space-y-2">
                <p className="text-[11px] leading-relaxed text-zinc-500">
                  Telefon yoki kompyuterdan rasm tanlang. Kvadrat rasm eng chiroyli chiqadi.
                </p>
                {draft.cover && (
                  <Button size="sm" variant="danger" onClick={() => setDraft({ ...draft, cover: '' })} disabled={coverBusy}>
                    Rasmni olib tashlash
                  </Button>
                )}
              </div>
            </div>
          </div>
          <div className="space-y-2 rounded-xl border border-zinc-800 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-300">Saytda eshitiladigan audio</span>
              <Badge tone={audioKind(draft.audio).tone}>{audioKind(draft.audio).label}</Badge>
            </div>
            <p className="text-[11px] leading-relaxed text-zinc-500">
              {!draft.audio
                ? "Audio yo'q: sayt qo'shiq nomi bo'yicha 30 soniyalik parchani o'zi topadi. To'liq qo'shiq uchun MP3 yuklang."
                : isAudioRef(draft.audio)
                  ? "Yuklangan fayl: qo'shiq to'liq eshitiladi."
                  : isPreviewLink(draft.audio)
                    ? "iTunes'dan 30 soniyalik parcha. To'liq qo'shiq uchun MP3 yuklang."
                    : 'Audio havola orqali eshitiladi.'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <label className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${upload !== null ? 'bg-zinc-800 text-zinc-500' : 'cursor-pointer bg-zinc-800 text-zinc-100 hover:bg-zinc-700'}`}>
                {upload !== null ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                {upload !== null ? `Yuklanmoqda ${Math.round(upload * 100)}%` : `MP3 yuklash (${MAX_AUDIO_MB} MB gacha)`}
                <input
                  type="file"
                  accept="audio/*,.mp3,.m4a,.ogg,.wav"
                  className="hidden"
                  disabled={upload !== null}
                  onChange={(e) => {
                    onAudioFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
              {draft.audio && (
                <Button size="sm" variant="danger" onClick={() => setDraft({ ...draft, audio: '' })} disabled={upload !== null}>
                  Audioni olib tashlash
                </Button>
              )}
            </div>
            {!isAudioRef(draft.audio) && (
              <input
                className={inputCls}
                value={draft.audio}
                onChange={(e) => setDraft({ ...draft, audio: e.target.value })}
                placeholder="Yoki to'g'ridan-to'g'ri audio havola: https://.../qoshiq.mp3"
                aria-label="Audio havola"
              />
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="primary" onClick={saveDraft} disabled={busy === 'draft' || upload !== null || coverBusy}>
              {busy === 'draft' ? 'Saqlanmoqda...' : 'Saqlash'}
            </Button>
          </div>
        </Card>
      )}

      {/* Song list */}
      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <h2 className="text-sm font-semibold">Qo'shiqlar</h2>
          <span className="text-xs text-zinc-500">{songs?.length ?? 0} ta · kartalar shu tartibda turadi</span>
        </div>
        {songs === null ? (
          <p className="p-5 text-sm text-zinc-500">Yuklanmoqda...</p>
        ) : songs.length === 0 ? (
          <div className="p-5">
            <Empty title="Hali qo'shiq yo'q" text="Yuqoridagi qidiruv orqali birinchi qo'shiqni qo'shing." />
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/80">
            {songs.map((s, i) => (
              <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                <span className="w-5 shrink-0 text-right text-xs tabular-nums text-zinc-600">{i + 1}</span>
                <Cover src={s.cover} className="h-11 w-11 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-100">{s.title}</p>
                  <p className="truncate text-xs text-zinc-500">{s.artist}</p>
                </div>
                <Badge tone={audioKind(s.audio).tone}>
                  <Music2 className="mr-1 inline h-3 w-3" />
                  {audioKind(s.audio).label}
                </Badge>
                <div className="flex shrink-0 gap-0.5">
                  <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0 || !!busy} aria-label="Yuqoriga">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === songs.length - 1 || !!busy} aria-label="Pastga">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" aria-label="Tahrirlash"
                    onClick={() => setDraft({ id: s.id, title: s.title, artist: s.artist, cover: s.cover, url: s.url ?? '', audio: s.audio ?? '' })}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove(s)} disabled={busy === `del-${s.id}`} aria-label="O'chirish">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Page texts */}
      <Card className="space-y-4">
        <h2 className="text-sm font-semibold">Sahifa matnlari</h2>
        <Field label="Sarlavha">
          <input className={inputCls} value={sd.title} onChange={(e) => setSettingsDraft({ ...sd, title: e.target.value })} />
        </Field>
        <Field label="Tavsif">
          <input className={inputCls} value={sd.subtitle} onChange={(e) => setSettingsDraft({ ...sd, subtitle: e.target.value })} />
        </Field>
        <Button
          variant="primary"
          disabled={!settingsDraft || busy === 'settings'}
          onClick={() =>
            run('settings', async () => {
              await saveMusicSettings(sd);
              setSettingsDraft(null);
            })
          }
        >
          Saqlash
        </Button>
      </Card>
    </div>
  );
};
