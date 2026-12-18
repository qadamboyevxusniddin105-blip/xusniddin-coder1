import React, { useMemo, useState } from 'react';
import { Eye, FileText, MessageSquare, TrendingUp } from 'lucide-react';
import { Article } from '../types';
import { FirebaseComment } from '../lib/firebase';
import { PostStats, todayKey } from '../lib/stats';
import { Card, Empty, formatNumber } from './ui';

interface Props {
  posts: Article[];
  stats: PostStats[];
  comments: FirebaseComment[];
  onOpenTab: (tab: 'posts' | 'messages') => void;
}

const RANGES = [7, 30, 90] as const;

function lastNDays(n: number): string[] {
  const out: string[] = [];
  const d = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i);
    out.push(todayKey(x));
  }
  return out;
}

const shortDate = (key: string) => {
  const [, m, d] = key.split('-');
  return `${d}.${m}`;
};

export const Dashboard: React.FC<Props> = ({ posts, stats, comments, onOpenTab }) => {
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);

  const statsBySlug = useMemo(() => new Map(stats.map((s) => [s.slug, s])), [stats]);
  const commentsBySlug = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of comments) m.set(c.articleId, (m.get(c.articleId) ?? 0) + 1);
    return m;
  }, [comments]);

  const days = useMemo(() => lastNDays(range), [range]);
  const series = useMemo(
    () =>
      days.map((day) => ({
        day,
        views: stats.reduce((sum, s) => sum + (s.days[day] ?? 0), 0),
      })),
    [days, stats],
  );

  const totalViews = stats.reduce((s, x) => s + x.views, 0);
  const rangeViews = series.reduce((s, x) => s + x.views, 0);
  const prevDays = useMemo(() => lastNDays(range * 2).slice(0, range), [range]);
  const prevViews = prevDays.reduce(
    (sum, day) => sum + stats.reduce((s, x) => s + (x.days[day] ?? 0), 0),
    0,
  );
  const delta = prevViews > 0 ? Math.round(((rangeViews - prevViews) / prevViews) * 100) : null;

  const published = posts.filter((p) => p.published !== false).length;
  const drafts = posts.length - published;
  const rangeStart = days[0];
  const newMessages = comments.filter((c) => c.createdAt.slice(0, 10) >= rangeStart).length;

  const topPosts = useMemo(
    () =>
      posts
        .map((p) => ({
          post: p,
          views: statsBySlug.get(p.slug)?.views ?? 0,
          rangeViews: days.reduce((s, d) => s + (statsBySlug.get(p.slug)?.days[d] ?? 0), 0),
          comments: commentsBySlug.get(p.slug) ?? 0,
        }))
        .sort((a, b) => b.views - a.views || b.comments - a.comments),
    [posts, statsBySlug, commentsBySlug, days],
  );
  const maxViews = Math.max(1, ...topPosts.map((t) => t.views));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Tahlil</h1>
          <p className="text-sm text-zinc-400">Postlaringiz qancha o'qilayotgani va o'quvchilar faolligi</p>
        </div>
        <div className="inline-flex rounded-xl border border-zinc-800 bg-[#12151f] p-1" role="group" aria-label="Davr">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                range === r ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {r} kun
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Eye} label={`Ko'rishlar (${range} kun)`} value={formatNumber(rangeViews)}
          note={delta === null ? 'Oldingi davr bilan solishtirish uchun ma\'lumot yo\'q' : `${delta >= 0 ? '+' : ''}${delta}% oldingi ${range} kunga nisbatan`} />
        <Stat icon={TrendingUp} label="Jami ko'rishlar" value={formatNumber(totalViews)} note="Hisoblash boshlangandan beri" />
        <Stat icon={FileText} label="Postlar" value={formatNumber(published)} note={drafts ? `+ ${drafts} ta qoralama` : 'Hammasi e\'lon qilingan'} onClick={() => onOpenTab('posts')} />
        <Stat icon={MessageSquare} label={`Xabarlar (${range} kun)`} value={formatNumber(newMessages)} note={`Jami ${comments.length} ta`} onClick={() => onOpenTab('messages')} />
      </div>

      <Card>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold">Kunlik ko'rishlar</h2>
          <span className="text-xs text-zinc-500">{shortDate(days[0])} – {shortDate(days[days.length - 1])}</span>
        </div>
        <BarChart data={series} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="mb-4 text-sm font-semibold">Eng ko'p o'qilgan postlar</h2>
          {topPosts.length === 0 ? (
            <Empty title="Postlar yo'q" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[11px] uppercase tracking-wide text-zinc-500">
                  <tr>
                    <th className="pb-2 font-semibold">Post</th>
                    <th className="pb-2 text-right font-semibold">{range} kun</th>
                    <th className="pb-2 text-right font-semibold">Jami</th>
                    <th className="pb-2 text-right font-semibold">Xabar</th>
                  </tr>
                </thead>
                <tbody>
                  {topPosts.slice(0, 8).map((t) => (
                    <tr key={t.post.slug} className="border-t border-zinc-800/70">
                      <td className="py-2.5 pr-3">
                        <div className="max-w-[16rem] truncate font-medium text-zinc-100 sm:max-w-sm">{t.post.title}</div>
                        <div className="mt-1 h-1 rounded-full bg-zinc-800">
                          <div className="h-1 rounded-full bg-sky-400" style={{ width: `${(t.views / maxViews) * 100}%` }} />
                        </div>
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-zinc-300">{formatNumber(t.rangeViews)}</td>
                      <td className="py-2.5 text-right tabular-nums text-zinc-100">{formatNumber(t.views)}</td>
                      <td className="py-2.5 text-right tabular-nums text-zinc-300">{t.comments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">So'nggi xabarlar</h2>
            <button type="button" onClick={() => onOpenTab('messages')} className="text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer">
              Hammasi →
            </button>
          </div>
          {comments.length === 0 ? (
            <Empty title="Hozircha xabar yo'q" />
          ) : (
            <ul className="space-y-3">
              {comments.slice(0, 5).map((c) => (
                <li key={c.id} className="rounded-xl bg-[#0b0e17] p-3">
                  <div className="flex justify-between gap-2 text-[11px] text-zinc-500">
                    <span className="truncate">{c.email}</span>
                    <span className="shrink-0">{c.formattedDate}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-zinc-200">{c.comment}</p>
                  <p className="mt-1 truncate text-[11px] text-zinc-500">
                    {posts.find((p) => p.slug === c.articleId)?.title ?? c.articleId}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};

const Stat: React.FC<{
  icon: React.ElementType;
  label: string;
  value: string;
  note?: string;
  onClick?: () => void;
}> = ({ icon: Icon, label, value, note, onClick }) => {
  const body = (
    <>
      <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
        <Icon className="h-4 w-4" />
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">{value}</div>
      {note && <div className="mt-1 text-[11px] leading-snug text-zinc-500">{note}</div>}
    </>
  );
  const cls = 'rounded-2xl border border-zinc-800 bg-[#12151f] p-4 text-left sm:p-5';
  return onClick ? (
    <button type="button" onClick={onClick} className={`${cls} cursor-pointer hover:border-zinc-700`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
};

/** Single-series bar chart: one hue, hover tooltip, no legend. */
const BarChart: React.FC<{ data: { day: string; views: number }[] }> = ({ data }) => {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.views));
  const niceMax = max <= 4 ? 4 : Math.ceil(max / 4) * 4;
  const ticks = [niceMax, niceMax / 2, 0];
  const labelEvery = Math.ceil(data.length / 7);

  if (max === 0) {
    return (
      <Empty
        title="Bu davrda ko'rishlar yo'q"
        text="Kimdir saytda post ochganda ko'rishlar shu yerda paydo bo'ladi."
      />
    );
  }

  return (
    <div className="relative">
      <div className="flex h-48 gap-2">
        <div className="flex w-8 flex-col justify-between text-right text-[10px] tabular-nums text-zinc-500">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">{formatNumber(t)}</span>
          ))}
        </div>
        <div className="relative flex-1">
          {ticks.map((t, i) => (
            <div
              key={t}
              className={`absolute inset-x-0 border-t ${i === ticks.length - 1 ? 'border-zinc-600' : 'border-zinc-800/80'}`}
              style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
            {data.map((d, i) => (
              <div
                key={d.day}
                className="group relative flex h-full flex-1 items-end"
                onMouseEnter={() => setHover(i)}
                onTouchStart={() => setHover(i)}
              >
                <div
                  className={`w-full rounded-t-[4px] transition-colors ${hover === i ? 'bg-sky-300' : 'bg-sky-400'}`}
                  style={{ height: `${(d.views / niceMax) * 100}%`, minHeight: d.views > 0 ? 2 : 0 }}
                />
              </div>
            ))}
          </div>
          {hover !== null && (
            <div
              className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-zinc-700 bg-[#0b0e17] px-2.5 py-1.5 text-xs shadow-lg"
              style={{ left: `${((hover + 0.5) / data.length) * 100}%` }}
            >
              <div className="text-zinc-400">{shortDate(data[hover].day)}</div>
              <div className="font-semibold tabular-nums text-white">{formatNumber(data[hover].views)} ko'rish</div>
            </div>
          )}
        </div>
      </div>
      <div className="ml-10 mt-2 flex gap-[2px] text-[10px] text-zinc-500">
        {data.map((d, i) => (
          <span key={d.day} className="flex-1 text-center">
            {i % labelEvery === 0 ? shortDate(d.day) : ''}
          </span>
        ))}
      </div>
    </div>
  );
};
