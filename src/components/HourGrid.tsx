'use client'

import { useState } from 'react'
import { CheckCircle, Clock, Plus, Edit2 } from 'lucide-react'
import { CATEGORIES, HOUR_SLOTS } from '@/lib/constants'
import UploadModal from './UploadModal'

interface Upload {
  id: string
  hour: number
  category: string
  notes?: string | null
  filePath: string
  fileName: string
}

interface HourGridProps {
  uploads: Upload[]
  date: string
  onRefresh: () => void
}

export default function HourGrid({ uploads, date, onRefresh }: HourGridProps) {
  const [modal, setModal] = useState<{ hour: number; existing: Upload | null } | null>(null)

  const uploadMap = new Map(uploads.map((u) => [u.hour, u]))

  function getCategoryColor(cat: string) {
    return CATEGORIES.find((c) => c.value === cat)?.color || '#64748b'
  }

  function getCategoryEmoji(cat: string) {
    return CATEGORIES.find((c) => c.value === cat)?.emoji || '📝'
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {HOUR_SLOTS.map((hour) => {
          const upload = uploadMap.get(hour)
          const isDone = !!upload
          const hourStart = `${String(hour + 5).padStart(2, '0')}:00`
          const hourEnd = `${String(hour + 6).padStart(2, '0')}:00`

          return (
            <button
              key={hour}
              onClick={() => setModal({ hour, existing: upload || null })}
              className={`relative group flex flex-col gap-2 p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] ${
                isDone
                  ? 'border-green-500/40 bg-green-500/10 hover:border-green-400/60'
                  : 'border-slate-700 bg-slate-800/50 hover:border-sky-500/50 hover:bg-slate-800'
              }`}
            >
              {/* Hour label & status */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500">Hour {hour + 1}</span>
                  <p className="text-xs text-slate-400 mt-0.5">{hourStart} – {hourEnd}</p>
                </div>
                {isDone ? (
                  <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
                ) : (
                  <div className="w-[18px] h-[18px] rounded-full border-2 border-slate-600 group-hover:border-sky-500 transition-colors flex-shrink-0" />
                )}
              </div>

              {/* Content */}
              {isDone && upload ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">{getCategoryEmoji(upload.category)}</span>
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        background: getCategoryColor(upload.category) + '22',
                        color: getCategoryColor(upload.category),
                      }}
                    >
                      {upload.category}
                    </span>
                  </div>
                  {upload.notes && (
                    <p className="text-xs text-slate-400 line-clamp-2">{upload.notes}</p>
                  )}
                  {/* Thumbnail */}
                  {upload.filePath && (upload.fileName.match(/\.(jpg|jpeg|png|webp|gif)$/i)) && (
                    <img
                      src={upload.filePath}
                      alt="Proof"
                      className="w-full h-16 object-cover rounded-lg opacity-70 group-hover:opacity-100 transition-opacity"
                    />
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-slate-500 group-hover:text-sky-400 transition-colors">
                  <Plus size={14} />
                  <span className="text-xs font-medium">Upload proof</span>
                </div>
              )}

              {/* Edit overlay for done slots */}
              {isDone && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-slate-700 rounded-lg p-1">
                    <Edit2 size={12} className="text-slate-300" />
                  </div>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {modal && (
        <UploadModal
          hour={modal.hour}
          date={date}
          existingUpload={modal.existing}
          onClose={() => setModal(null)}
          onSuccess={onRefresh}
        />
      )}
    </>
  )
}
