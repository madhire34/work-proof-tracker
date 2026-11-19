'use client'

import { format, parseISO } from 'date-fns'
import { ExternalLink, FileText, Trash2 } from 'lucide-react'
import type { WorkEntry } from '@/lib/entries'
import { getCategory } from '@/lib/constants'

interface EntryCardProps {
  entry: WorkEntry
  onDelete?: (id: string) => void
  showImage?: boolean
}

export default function EntryCard({ entry, onDelete, showImage = true }: EntryCardProps) {
  const category = getCategory(entry.category)
  const isImage = entry.fileType.startsWith('image/') && Boolean(entry.filePath)

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 transition-colors hover:border-slate-700">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium"
              style={{ backgroundColor: `${category.color}1f`, color: category.color }}
            >
              <span aria-hidden="true">{category.emoji}</span>
              {category.label}
            </span>
            <span className="font-mono uppercase tracking-[0.14em] text-slate-500">
              {format(parseISO(entry.date), 'EEE, MMM d')}
            </span>
          </div>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              className="rounded-lg p-1.5 text-slate-600 opacity-100 transition-all hover:bg-rose-500/10 hover:text-rose-400 focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
              aria-label={`Delete entry: ${entry.title}`}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>

        <h3 className="mt-3 text-[15px] font-semibold leading-snug text-white">{entry.title}</h3>

        {entry.description && (
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-400">
            {entry.description}
          </p>
        )}

        {entry.skills.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {entry.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-lime-300/20 bg-lime-300/[0.07] px-2 py-0.5 font-mono text-[11px] text-lime-200/90"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {entry.filePath && (
          <a
            href={entry.filePath}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-lime-300"
          >
            {isImage ? <ExternalLink size={13} /> : <FileText size={13} />}
            {entry.fileName || 'View proof'}
          </a>
        )}
      </div>

      {showImage && isImage && (
        <a href={entry.filePath} target="_blank" rel="noreferrer" className="block border-t border-slate-800">
          <img
            src={entry.filePath}
            alt={`Proof for ${entry.title}`}
            className="max-h-56 w-full object-cover transition-opacity hover:opacity-90"
            loading="lazy"
          />
        </a>
      )}
    </article>
  )
}
