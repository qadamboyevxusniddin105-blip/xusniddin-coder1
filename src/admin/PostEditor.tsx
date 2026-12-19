import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Code2, Plus, Save, Trash2, Wand2 } from 'lucide-react';
import { Article, ArticleImage, ArticleSection, CategoryFilter, LocalizedArticleContent, PostLanguage } from '../types';
import {
  formatDateFor,
  getTranslation,
  isBuiltInSlug,
  monthNameEn,
  readTimeFor,
  savePost,
  slugify,
  toIsoDate,
} from '../lib/posts';
import { Button, Card, Field, cx, errorText, inputCls } from './ui';
import { ImagePicker } from './ImagePicker';

/** Card colours shown in light mode. Full class strings so Tailwind generates them. */
const GRADIENTS = [
  'bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100',
  'bg-gradient-to-br from-sky-200 via-sky-100 to-indigo-100',
  'bg-gradient-to-br from-sky-200 via-blue-100 to-cyan-100',
  'bg-gradient-to-br from-sky-100 via-indigo-50 to-blue-200',
  'bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100',
  'bg-gradient-to-br from-rose-100 via-sky-100 to-indigo-100',
  'bg-gradient-to-br from-emerald-100 via-teal-50 to-sky-100',
  'bg-gradient-to-br from-amber-100 via-orange-50 to-rose-100',
  'bg-gradient-to-br from-violet-200 via-purple-100 to-pink-100',
];

const TAGS: CategoryFilter[] = [
  '#life', '#thinking', '#philosophy', '#love', '#movies', '#coding',
  '#web', '#ai', '#music', '#psychology', '#science', '#school',
];

const LANGS: { id: PostLanguage; label: string }[] = [
  { id: 'EN', label: 'English' },
  { id: 'UZ', label: "O'zbekcha" },
  { id: 'RU', label: 'Русский' },
];

interface SectionDraft {
  heading: string;
  body: string;
  quote: string;
  hasCode: boolean;
  codeLanguage: string;
  codeFilename: string;
  code: string;
  images: ArticleImage[];
}

interface ContentDraft {
  title: string;
  subtitle: string;
  summary: string;
  leadParagraph: string;
  sections: SectionDraft[];
  conclusion: string;
}

const emptySection = (): SectionDraft => ({
  heading: '', body: '', quote: '', hasCode: false, codeLanguage: 'typescript', codeFilename: '', code: '', images: [],
});

const emptyContent = (): ContentDraft => ({
  title: '', subtitle: '', summary: '', leadParagraph: '', sections: [emptySection()], conclusion: '',
});

function toSectionDraft(s: ArticleSection): SectionDraft {
  return {
    heading: s.heading ?? '',
    body: (s.body ?? []).join('\n\n'),
    quote: s.quote ?? '',
    hasCode: !!s.codeSnippet,
    codeLanguage: s.codeSnippet?.language ?? 'typescript',
    codeFilename: s.codeSnippet?.filename ?? '',
    code: s.codeSnippet?.code ?? '',
    images: s.images ?? [],
  };
}

function fromSectionDraft(s: SectionDraft): ArticleSection | null {
  const body = s.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const images = s.images
    .filter((img) => img.src)
    .map((img) => ({ src: img.src, ...(img.caption?.trim() ? { caption: img.caption.trim() } : {}) }));
  if (!s.heading.trim() && body.length === 0 && !s.quote.trim() && !(s.hasCode && s.code.trim()) && images.length === 0) return null;
  return {
    heading: s.heading.trim(),
    body,
    ...(s.quote.trim() ? { quote: s.quote.trim() } : {}),
    ...(s.hasCode && s.code.trim()
      ? {
          codeSnippet: {
            language: s.codeLanguage.trim() || 'text',
            ...(s.codeFilename.trim() ? { filename: s.codeFilename.trim() } : {}),
            code: s.code.replace(/\s+$/, ''),
          },
        }
      : {}),
    ...(images.length ? { images } : {}),
  };
}

function fromArticle(a: Article): ContentDraft {
  return {
    title: a.title,
    subtitle: a.subtitle ?? '',
    summary: a.summary,
    leadParagraph: a.content.leadParagraph ?? '',
    sections: a.content.sections.length ? a.content.sections.map(toSectionDraft) : [emptySection()],
    conclusion: a.content.conclusion ?? '',
  };
}

function fromLocalized(l: LocalizedArticleContent | null): ContentDraft {
  if (!l) return emptyContent();
  return {
    title: l.title,
    subtitle: l.subtitle ?? '',
    summary: l.summary,
    leadParagraph: l.leadParagraph ?? '',
    sections: l.sections.length ? l.sections.map(toSectionDraft) : [emptySection()],
    conclusion: l.conclusion ?? '',
  };
}

const sectionsOf = (c: ContentDraft) =>
  c.sections.map(fromSectionDraft).filter((s): s is ArticleSection => s !== null);

const wordCount = (c: ContentDraft) =>
  [c.leadParagraph, c.conclusion, ...c.sections.flatMap((s) => [s.heading, s.body, s.quote])]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

const isFilled = (c: ContentDraft) => c.title.trim() !== '';

interface Props {
  initial: Article | null;
  existingSlugs: string[];
  onClose: () => void;
}

export const PostEditor: React.FC<Props> = ({ initial, existingSlugs, onClose }) => {
  const isNew = !initial;
  const [lang, setLang] = useState<PostLanguage>('EN');
  const [content, setContent] = useState<Record<PostLanguage, ContentDraft>>(() => ({
    EN: initial ? fromArticle(initial) : emptyContent(),
    UZ: initial ? fromLocalized(getTranslation(initial, 'UZ')) : emptyContent(),
    RU: initial ? fromLocalized(getTranslation(initial, 'RU')) : emptyContent(),
  }));
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [category, setCategory] = useState<Article['category']>(initial?.category ?? 'Personal');
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [date, setDate] = useState(initial?.sortDate ?? toIsoDate(initial?.publishedDate ?? ''));
  const [minutes, setMinutes] = useState<number>(initial?.readTimeMinutes ?? 5);
  const [gradient, setGradient] = useState(initial?.cardGradient ?? GRADIENTS[0]);
  const [published, setPublished] = useState(initial?.published !== false);
  const [cover, setCover] = useState<ArticleImage[]>(initial?.coverImage ? [initial.coverImage] : []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  const c = content[lang];
  const markDirty = () => {
    setDirty(true);
    setSaved(false);
    setError('');
  };

  const update = (patch: Partial<ContentDraft>) => {
    markDirty();
    setContent((prev) => {
      const next = { ...prev, [lang]: { ...prev[lang], ...patch } };
      if (lang === 'EN' && patch.title !== undefined && !slugTouched) setSlug(slugify(patch.title));
      return next;
    });
  };

  const updateSection = (i: number, patch: Partial<SectionDraft>) =>
    update({ sections: c.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  const moveSection = (i: number, dir: -1 | 1) => {
    const arr = [...c.sections];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    update({ sections: arr });
  };

  const suggestedMinutes = useMemo(() => Math.max(1, Math.round(wordCount(content.EN) / 200)), [content.EN]);

  const close = () => {
    if (dirty && !window.confirm("Saqlanmagan o'zgarishlar bor. Chiqib ketasizmi?")) return;
    onClose();
  };

  const handleSave = async () => {
    setError('');
    const en = content.EN;
    const cleanSlug = slugify(slug);
    const problems: string[] = [];
    if (!en.title.trim()) problems.push('Sarlavha (English) kiritilmagan');
    if (!en.summary.trim()) problems.push('Qisqacha tavsif (English) kiritilmagan');
    if (!cleanSlug) problems.push('Havola (slug) kiritilmagan');
    if (cleanSlug !== initial?.slug && existingSlugs.includes(cleanSlug)) problems.push(`"${cleanSlug}" havolali post allaqachon bor`);
    if (!initial && isBuiltInSlug(cleanSlug)) problems.push(`"${cleanSlug}" havolasi band`);
    if (!en.leadParagraph.trim() && sectionsOf(en).length === 0) problems.push("Post matni bo'sh: kirish yoki kamida bitta bo'lim yozing");
    if (!date) problems.push('Sana tanlanmagan');
    if (problems.length) {
      setError(problems.join(' · '));
      setLang('EN');
      return;
    }

    const translations: Article['translations'] = {};
    for (const l of ['UZ', 'RU'] as const) {
      const d = content[l];
      if (!isFilled(d)) continue;
      translations[l] = {
        title: d.title.trim(),
        ...(d.subtitle.trim() ? { subtitle: d.subtitle.trim() } : {}),
        readTime: readTimeFor(l, minutes),
        publishedDate: formatDateFor(l, date),
        summary: d.summary.trim() || en.summary.trim(),
        ...(d.leadParagraph.trim() ? { leadParagraph: d.leadParagraph.trim() } : {}),
        sections: sectionsOf(d),
        ...(d.conclusion.trim() ? { conclusion: d.conclusion.trim() } : {}),
      };
    }

    const article: Article = {
      ...(initial ?? {}),
      id: cleanSlug,
      slug: cleanSlug,
      title: en.title.trim(),
      ...(en.subtitle.trim() ? { subtitle: en.subtitle.trim() } : { subtitle: undefined }),
      category,
      tags,
      readTime: readTimeFor('EN', minutes),
      readTimeMinutes: minutes,
      year: date.slice(0, 4),
      month: monthNameEn(date),
      publishedDate: formatDateFor('EN', date),
      sortDate: date,
      cardGradient: gradient,
      coverImage: cover[0]?.src
        ? { src: cover[0].src, ...(cover[0].caption?.trim() ? { caption: cover[0].caption.trim() } : {}) }
        : undefined,
      summary: en.summary.trim(),
      author: initial?.author ?? { name: 'Xusniddin Qadamboyev', handle: '@Monsterpmo' },
      content: {
        ...(en.leadParagraph.trim() ? { leadParagraph: en.leadParagraph.trim() } : {}),
        sections: sectionsOf(en),
        ...(en.conclusion.trim() ? { conclusion: en.conclusion.trim() } : {}),
      },
      translations,
      published,
    };

    setSaving(true);
    try {
      await savePost(article, initial?.slug);
      setDirty(false);
      setSaved(true);
      if (isNew) onClose();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={close} aria-label="Orqaga">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-bold">{isNew ? 'Yangi post' : 'Postni tahrirlash'}</h1>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs text-emerald-300">Saqlandi ✓</span>}
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4" /> {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </Button>
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Content column */}
        <div className="space-y-5 lg:col-span-2">
          <div className="flex gap-1 overflow-x-auto rounded-xl border border-zinc-800 bg-[#12151f] p-1" role="tablist" aria-label="Til">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                role="tab"
                aria-selected={lang === l.id}
                onClick={() => setLang(l.id)}
                className={cx(
                  'flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer',
                  lang === l.id ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white',
                )}
              >
                {l.label}
                {l.id !== 'EN' && (
                  <span className={cx('ml-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle', isFilled(content[l.id]) ? 'bg-emerald-400' : 'bg-zinc-600')} />
                )}
              </button>
            ))}
          </div>

          {lang !== 'EN' && !isFilled(c) && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sky-500/10 px-4 py-3 text-xs text-sky-200">
              <span>Bu tilda tarjima yo'q: o'quvchilarga inglizcha matn ko'rsatiladi.</span>
              <Button size="sm" onClick={() => update(structuredClone(content.EN))}>
                <Wand2 className="h-3.5 w-3.5" /> Inglizcha matndan nusxa olish
              </Button>
            </div>
          )}

          <Card className="space-y-4">
            <Field label="Sarlavha *">
              <input className={inputCls} value={c.title} onChange={(e) => update({ title: e.target.value })} placeholder="Post sarlavhasi" />
            </Field>
            <Field label="Kichik sarlavha">
              <input className={inputCls} value={c.subtitle} onChange={(e) => update({ subtitle: e.target.value })} placeholder="Bir jumlada nima haqida" />
            </Field>
            <Field label={lang === 'EN' ? 'Qisqacha tavsif *' : 'Qisqacha tavsif'} hint="Qidiruvda va ulashilganda ko'rinadi">
              <textarea className={`${inputCls} min-h-20`} value={c.summary} onChange={(e) => update({ summary: e.target.value })} />
            </Field>
            <Field label="Kirish qismi" hint="Post boshidagi katta harf bilan boshlanadigan paragraf">
              <textarea className={`${inputCls} min-h-28`} value={c.leadParagraph} onChange={(e) => update({ leadParagraph: e.target.value })} />
            </Field>
          </Card>

          {c.sections.map((s, i) => (
            <Card key={i} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{i + 1}-bo'lim</span>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => moveSection(i, -1)} disabled={i === 0} aria-label="Yuqoriga"><ArrowUp className="h-3.5 w-3.5" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => moveSection(i, 1)} disabled={i === c.sections.length - 1} aria-label="Pastga"><ArrowDown className="h-3.5 w-3.5" /></Button>
                  <Button size="sm" variant="danger" aria-label="Bo'limni o'chirish"
                    onClick={() => update({ sections: c.sections.length > 1 ? c.sections.filter((_, j) => j !== i) : [emptySection()] })}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <Field label="Bo'lim sarlavhasi">
                <input className={inputCls} value={s.heading} onChange={(e) => updateSection(i, { heading: e.target.value })} />
              </Field>
              <Field label="Matn" hint="Paragraflarni bo'sh qator bilan ajrating">
                <textarea className={`${inputCls} min-h-40`} value={s.body} onChange={(e) => updateSection(i, { body: e.target.value })} />
              </Field>
              <Field label="Iqtibos (ixtiyoriy)">
                <input className={inputCls} value={s.quote} onChange={(e) => updateSection(i, { quote: e.target.value })} />
              </Field>
              {s.hasCode ? (
                <div className="space-y-3 rounded-xl border border-zinc-800 p-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Dasturlash tili">
                      <input className={inputCls} value={s.codeLanguage} onChange={(e) => updateSection(i, { codeLanguage: e.target.value })} />
                    </Field>
                    <Field label="Fayl nomi">
                      <input className={inputCls} value={s.codeFilename} onChange={(e) => updateSection(i, { codeFilename: e.target.value })} placeholder="App.tsx" />
                    </Field>
                  </div>
                  <textarea className={`${inputCls} min-h-32 font-mono text-xs`} spellCheck={false} value={s.code} onChange={(e) => updateSection(i, { code: e.target.value })} />
                  <Button size="sm" variant="danger" onClick={() => updateSection(i, { hasCode: false, code: '' })}>Kodni olib tashlash</Button>
                </div>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => updateSection(i, { hasCode: true })}>
                  <Code2 className="h-3.5 w-3.5" /> Kod qo'shish
                </Button>
              )}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-zinc-300">Rasmlar</span>
                {lang !== 'EN' && s.images.length === 0 && (
                  <p className="text-[11px] text-zinc-500">Bo'sh qoldirsangiz, English versiyadagi shu bo'lim rasmlari ko'rsatiladi.</p>
                )}
                <ImagePicker images={s.images} onChange={(images) => updateSection(i, { images })} />
              </div>
            </Card>
          ))}

          <Button className="w-full" onClick={() => update({ sections: [...c.sections, emptySection()] })}>
            <Plus className="h-4 w-4" /> Bo'lim qo'shish
          </Button>

          <Card>
            <Field label="Xulosa (ixtiyoriy)">
              <textarea className={`${inputCls} min-h-20`} value={c.conclusion} onChange={(e) => update({ conclusion: e.target.value })} />
            </Field>
          </Card>
        </div>

        {/* Settings column */}
        <div className="space-y-5">
          <Card className="space-y-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span>
                <span className="block text-sm font-semibold">E'lon qilingan</span>
                <span className="block text-[11px] text-zinc-500">{published ? "Saytda hamma ko'radi" : "Qoralama: faqat shu yerda ko'rinadi"}</span>
              </span>
              <input type="checkbox" className="h-5 w-5 accent-[#E2F16D]" checked={published} onChange={(e) => { setPublished(e.target.checked); markDirty(); }} />
            </label>
            <Field label="Havola (slug) *" hint={`Sayt manzili: ?post=${slugify(slug) || '...'}`}>
              <input className={inputCls} value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); markDirty(); }} placeholder="mening-postim" />
            </Field>
            <Field label="Sana *">
              <input type="date" className={`${inputCls} [color-scheme:dark]`} value={date} onChange={(e) => { setDate(e.target.value); markDirty(); }} />
            </Field>
            <Field label="O'qish vaqti (daqiqa)" hint={`Matn hajmiga ko'ra taxminan ${suggestedMinutes} daqiqa`}>
              <div className="flex gap-2">
                <input type="number" min={1} max={120} className={inputCls} value={minutes} onChange={(e) => { setMinutes(Math.max(1, Number(e.target.value) || 1)); markDirty(); }} />
                <Button onClick={() => { setMinutes(suggestedMinutes); markDirty(); }} title="Avtomatik hisoblash">
                  <Wand2 className="h-4 w-4" />
                </Button>
              </div>
            </Field>
          </Card>

          <Card className="space-y-2">
            <span className="block text-sm font-semibold">Muqova rasmi</span>
            <span className="block text-[11px] text-zinc-500">Post ochilganda eng tepada ko'rinadi</span>
            <ImagePicker single label="Rasm yuklash" images={cover} onChange={(v) => { setCover(v); markDirty(); }} />
          </Card>

          <Card className="space-y-4">
            <Field label="Kategoriya">
              <select className={inputCls} value={category} onChange={(e) => { setCategory(e.target.value as Article['category']); markDirty(); }}>
                <option value="Personal">Personal</option>
                <option value="Web Development">Web Development</option>
              </select>
            </Field>
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Teglar</span>
              <div className="flex flex-wrap gap-1.5">
                {TAGS.map((t) => {
                  const on = tags.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => { setTags(on ? tags.filter((x) => x !== t) : [...tags, t]); markDirty(); }}
                      className={cx('rounded-full px-2.5 py-1 text-xs font-medium cursor-pointer', on ? 'bg-[#E2F16D] text-[#111111]' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700')}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-zinc-300">Karta rangi (yorug' rejimda)</span>
              <div className="grid grid-cols-5 gap-2">
                {GRADIENTS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-label="Rangni tanlash"
                    aria-pressed={gradient === g}
                    onClick={() => { setGradient(g); markDirty(); }}
                    className={cx('h-9 rounded-lg border-2 cursor-pointer', g, gradient === g ? 'border-[#E2F16D]' : 'border-transparent')}
                  />
                ))}
              </div>
            </div>
          </Card>

          {!isNew && (
            <p className="px-1 text-[11px] leading-relaxed text-zinc-500">
              Havolani o'zgartirsangiz, eski havola bilan ulashilgan linklar ishlamay qoladi va ko'rishlar statistikasi yangi havoladan qayta boshlanadi.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
