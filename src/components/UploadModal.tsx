'use client'

import { useState, useRef } from 'react'
import toast from 'react-hot-toast'
import { Upload, X, Image as ImageIcon, FileText } from 'lucide-react'
import { CATEGORIES } from '@/lib/constants'

interface UploadModalProps {
  hour: number
  date: string
  existingUpload?: { id: string; category: string; notes?: string | null; filePath: string } | null
  onClose: () => void
  onSuccess: () => void
}

export default function UploadModal({ hour, date, existingUpload, onClose, onSuccess }: UploadModalProps) {
  const [category, setCategory] = useState(existingUpload?.category || CATEGORIES[0].value)
  const [notes, setNotes] = useState(existingUpload?.notes || '')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFile(f: File) {
    setFile(f)
    if (f.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => setPreview(e.target?.result as string)
      reader.readAsDataURL(f)
    } else {
      setPreview(null)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file && !existingUpload) {
      toast.error('Please select a file')
      return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      if (file) fd.append('file', file)
      fd.append('hour', String(hour))
      fd.append('category', category)
      fd.append('notes', notes)
      fd.append('date', date)

      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Upload failed')
      } else {
        const msg = data.isComplete
          ? '🏆 Day complete! All 17 hours logged!'
          : `✅ Hour ${hour + 1} proof uploaded! (${data.totalHours}/17 done)`
        toast.success(msg, { duration: 4000 })
        onSuccess()
        onClose()
      }
    } catch {
      toast.error('Upload failed')
    } finally {
      setLoading(false)
    }
  }

  const hourLabel = `Hour ${hour + 1} (${String(hour + 5).padStart(2, '0')}:00 – ${String(hour + 6).padStart(2, '0')}:00)`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <div>
            <h2 className="text-lg font-bold text-white">Upload Work Proof</h2>
            <p className="text-slate-400 text-sm mt-0.5">{hourLabel}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    category === cat.value
                      ? 'border-sky-500 bg-sky-500/10 text-sky-400'
                      : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span className="truncate">{cat.value}</span>
                </button>
              ))}
            </div>
          </div>

          {/* File Drop Zone */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Screenshot / Proof {existingUpload && <span className="text-slate-500">(optional - replaces existing)</span>}
            </label>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragging(false)
                const f = e.dataTransfer.files[0]
                if (f) handleFile(f)
              }}
              onClick={() => fileRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-6 cursor-pointer transition-all text-center ${
                dragging
                  ? 'border-sky-500 bg-sky-500/10'
                  : file
                  ? 'border-green-500/50 bg-green-500/5'
                  : 'border-slate-600 bg-slate-800/50 hover:border-sky-500/50 hover:bg-slate-800'
              }`}
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-32 mx-auto rounded-lg object-contain" />
              ) : file ? (
                <div className="flex items-center justify-center gap-2 text-green-400">
                  <FileText size={24} />
                  <span className="text-sm font-medium truncate max-w-xs">{file.name}</span>
                </div>
              ) : existingUpload ? (
                <div className="text-slate-400">
                  <ImageIcon size={24} className="mx-auto mb-2 text-green-400" />
                  <p className="text-sm text-green-400 font-medium">Proof already uploaded</p>
                  <p className="text-xs text-slate-500 mt-1">Click to replace</p>
                </div>
              ) : (
                <div className="text-slate-400">
                  <Upload size={24} className="mx-auto mb-2" />
                  <p className="text-sm font-medium">Drop file here or click to browse</p>
                  <p className="text-xs text-slate-500 mt-1">PNG, JPG, WebP, GIF, PDF · Max 10MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Notes <span className="text-slate-500">(optional)</span>
            </label>
            <textarea
              rows={2}
              className="input resize-none"
              placeholder="What did you study this hour?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || (!file && !existingUpload)}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Upload size={16} />
                  {existingUpload ? 'Update Proof' : 'Upload Proof'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
