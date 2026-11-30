/**
 * Word counts for /insights pages: the Article schema's wordCount and the
 * index card's "N min read". The research articles store theirs; a checklist's
 * and a guide's are counted from what the page shows. Code examples are not
 * words a reader reads as prose, so a guide's count leaves them out.
 */
import { isChecklist, isGuide, type Insight } from '@/data/insights';
import { countWords } from '@/lib/richText';

export function insightWordCount(article: Insight): number {
  if (article.word_count) return article.word_count;
  const tables = article.sections.flatMap((s) =>
    s.table ? [s.table.caption, ...s.table.headers, ...s.table.rows.flat()] : []
  );
  if (isGuide(article)) {
    return countWords(
      article.title,
      article.summary_answer,
      article.audience,
      ...article.sections.flatMap((s) => [
        s.heading,
        s.body,
        ...(s.bullets ?? []),
        ...(s.steps ?? []).flatMap((st) => [st.heading, st.body]),
        s.callout?.text ?? '',
        s.after ?? '',
      ]),
      ...tables,
      article.get_help.heading,
      article.get_help.body,
      ...article.limitations
    );
  }
  const items = isChecklist(article)
    ? [
        ...new Set(article.items.map((i) => i.group)),
        ...article.items.flatMap((i) => [i.check, i.why, i.test]),
      ]
    : [];
  return countWords(
    article.title,
    article.summary_answer,
    article.dataset_note ?? '',
    ...(article.key_findings ?? []),
    ...items,
    ...article.sections.flatMap((s) => [s.heading, s.body]),
    ...tables,
    ...article.limitations,
    ...(article.cannot_answer ?? [])
  );
}

/** Reading time at about 230 words a minute, rounded up, never below one. */
export function readingMinutes(article: Insight): number {
  return Math.max(1, Math.ceil(insightWordCount(article) / 230));
}
