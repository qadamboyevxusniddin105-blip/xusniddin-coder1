import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Article } from '../types';
import { FirebaseComment } from '../lib/firebase';
import { PostStats } from '../lib/stats';
import { removePost, savePost } from '../lib/posts';
import { Badge, Button, Card, Empty, errorText, formatNumber, inputCls } from './ui';
import { PostEditor } from './PostEditor';

interface Props {
  posts: Article[];
  stats: PostStats[];
  comments: FirebaseComment[];
  loading: boolean;
}

type StatusFilter = 'all' | 'published' | 'draft';

const siteUrl = (slug: string) => new URL(`./?post=${encodeURIComponent(slug)}`, window.location.href).toString();

export const PostsPage: React.FC<Props> = ({ posts, stats, comments, loading }) => {
  const [editing, setEditing] = useState<Article | 'new' | null>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  const views = useMemo(() => new Map(stats.map((s) => [s.slug, s.views])), [stats]);
  const commentCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of comments) m.set(c.articleId, (m.get(c.articleId) ?? 0) + 1);
    return m;
  }, [comments]);

  const filtered = posts.filter((p) => {
    if (status === 'published' && p.published === false) return false;
    if (status === 'draft' && p.published !== false) return false;
    const q = query.trim().toLowerCase();
    return !q || p.title.toLowerCase().includes(q) || p.slug.includes(q) || p.tags.some((t) => t.includes(q));
  });

  if (editing) {
    return (
      <PostEditor
        initial={editing === 'new' ? null : editing}
        existingSlugs={posts.map((p) => p.slug)}
        onClose={() => setEditing(null)}
      />
    );
  }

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

  const togglePublish = (p: Article) =>
    run(`pub-${p.slug}`, () => savePost({ ...p, published: p.published === false }));

  const remove = (p: Article) => {
    if (!window.confirm(`"${p.title}" postini o'chirasizmi? Bu amalni qaytarib bo'lmaydi.`)) return;
    run(`del-${p.slug}`, () => removePost(p.slug));
  };

  const counts = {
    all: posts.length,
    published: posts.filter((p) => p.published !== false).length,
    draft: posts.filter((p) => p.published === false).length,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Postlar</h1>
          <p className="text-sm text-zinc-400">Yangi post yozing, tahrirlang yoki o'chiring</p>
        </div>
        <Button variant="primary" onClick={() => setEditing('new')}>
          <Plus className="h-4 w-4" /> Yangi post
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Postlarni qidirish..."
            className={`${inputCls} pl-10`}
          />
        </div>
        <div className="inline-flex shrink-0 rounded-xl border border-zinc-800 bg-[#12151f] p-1" role="group" aria-label="Holat">
          {(
            [
              ['all', 'Hammasi'],
              ['published', "E'lon qilingan"],
              ['draft', 'Qoralama'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStatus(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                status === id ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {label} <span className="text-zinc-500">{counts[id]}</span>
            </button>
          ))}
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      {loading ? (
        <p className="text-sm text-zinc-500">Yuklanmoqda...</p>
      ) : filtered.length === 0 ? (
        <Empty title="Post topilmadi" text="Qidiruv yoki filtrni o'zgartirib ko'ring." />
      ) : (
        <Card className="divide-y divide-zinc-800/80 p-0">
          {filtered.map((p) => (
            <div key={p.slug} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate font-semibold text-zinc-100">{p.title}</h3>
                  {p.published === false ? <Badge tone="amber">Qoralama</Badge> : <Badge tone="green">E'lon qilingan</Badge>}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500">
                  <span>{p.publishedDate}</span>
                  <span>{p.category}</span>
                  <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" />{formatNumber(views.get(p.slug) ?? 0)}</span>
                  <span>{commentCounts.get(p.slug) ?? 0} xabar</span>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1.5">
                <Button size="sm" onClick={() => setEditing(p)}>
                  <Pencil className="h-3.5 w-3.5" /> Tahrirlash
                </Button>
                <Button size="sm" variant="ghost" disabled={busy === `pub-${p.slug}`} onClick={() => togglePublish(p)}
                  title={p.published === false ? "E'lon qilish" : 'Qoralamaga qaytarish'}>
                  {p.published === false ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  {p.published === false ? "E'lon qilish" : 'Yashirish'}
                </Button>
                {p.published !== false && (
                  <a href={siteUrl(p.slug)} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center rounded-xl px-2.5 py-1.5 text-zinc-300 hover:bg-zinc-800" title="Saytda ko'rish">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <Button size="sm" variant="danger" disabled={busy === `del-${p.slug}`} onClick={() => remove(p)} title="O'chirish">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};
