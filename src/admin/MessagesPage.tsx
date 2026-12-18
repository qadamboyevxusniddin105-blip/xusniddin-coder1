import React, { useMemo, useState } from 'react';
import { Mail, Search, Trash2 } from 'lucide-react';
import { Article } from '../types';
import { FirebaseComment } from '../lib/firebase';
import { deleteComment } from '../lib/stats';
import { Button, Card, Empty, errorText, inputCls } from './ui';

interface Props {
  posts: Article[];
  comments: FirebaseComment[];
}

export const MessagesPage: React.FC<Props> = ({ posts, comments }) => {
  const [postFilter, setPostFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  const titles = useMemo(() => new Map(posts.map((p) => [p.slug, p.title])), [posts]);
  const postsWithMessages = useMemo(() => {
    const ids = Array.from(new Set(comments.map((c) => c.articleId)));
    return ids.map((id) => ({ id, title: titles.get(id) ?? id }));
  }, [comments, titles]);

  const filtered = comments.filter((c) => {
    if (postFilter !== 'all' && c.articleId !== postFilter) return false;
    const q = query.trim().toLowerCase();
    return !q || c.comment.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
  });

  const remove = async (c: FirebaseComment) => {
    if (!window.confirm("Bu xabarni o'chirasizmi? U saytdan ham o'chadi.")) return;
    setBusy(c.id);
    setError('');
    try {
      await deleteComment(c.id);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(null);
    }
  };

  const replyHref = (c: FirebaseComment) => {
    const title = titles.get(c.articleId) ?? c.articleId;
    const subject = encodeURIComponent(`Re: ${title}`);
    const body = encodeURIComponent(`\n\n---\nSizning xabaringiz:\n${c.comment}`);
    return `mailto:${c.email}?subject=${subject}&body=${body}`;
  };

  const postUrl = (slug: string) => new URL(`./?post=${encodeURIComponent(slug)}`, window.location.href).toString();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Xabarlar</h1>
        <p className="text-sm text-zinc-400">O'quvchilar postlar ostida qoldirgan fikr va savollar</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Xabar yoki email bo'yicha qidirish..." className={`${inputCls} pl-10`} />
        </div>
        <select className={`${inputCls} sm:w-72`} value={postFilter} onChange={(e) => setPostFilter(e.target.value)} aria-label="Post bo'yicha filtr">
          <option value="all">Barcha postlar ({comments.length})</option>
          {postsWithMessages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} ({comments.filter((c) => c.articleId === p.id).length})
            </option>
          ))}
        </select>
      </div>

      {error && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      {filtered.length === 0 ? (
        <Empty title="Xabar yo'q" text={comments.length ? "Filtrni o'zgartirib ko'ring." : "O'quvchilar post ostida xabar qoldirganda shu yerda ko'rinadi."} />
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => (
            <Card key={c.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <a href={`mailto:${c.email}`} className="block truncate text-sm font-semibold text-sky-300 hover:underline">{c.email}</a>
                  <a href={postUrl(c.articleId)} target="_blank" rel="noopener noreferrer" className="block truncate text-xs text-zinc-500 hover:text-zinc-300">
                    {titles.get(c.articleId) ?? c.articleId}
                  </a>
                </div>
                <span className="shrink-0 text-xs text-zinc-500">{c.formattedDate}</span>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-200">{c.comment}</p>
              <div className="flex gap-2">
                <a href={replyHref(c)} className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-100 hover:bg-zinc-700">
                  <Mail className="h-3.5 w-3.5" /> Javob yozish
                </a>
                <Button size="sm" variant="danger" disabled={busy === c.id} onClick={() => remove(c)}>
                  <Trash2 className="h-3.5 w-3.5" /> O'chirish
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
