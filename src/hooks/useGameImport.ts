import { useRef, useState, type DragEvent } from 'react'
import { romImportService, type ImportProgress } from '@/services/romImportService'
import { requestPersistentStorage } from '@/services/storageEstimateService'

/** Adds games from the file picker or from files dropped on the page. */
export function useGameImport() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [imports, setImports] = useState<Record<string, ImportProgress>>({})
  const [dragging, setDragging] = useState(false)

  async function importFiles(files: FileList | File[] | null) {
    const list = [...(files ?? [])]
    if (inputRef.current) inputRef.current.value = ''
    if (list.length === 0) return
    try {
      const results = await romImportService.importFiles(list, (progress) => setImports((current) => ({ ...current, [progress.fileName]: progress })))
      if (results.some((result) => result.stage === 'Complete')) await requestPersistentStorage()
    } catch (error) {
      if (import.meta.env.DEV) console.error('Games could not be added.', error)
    }
  }

  // Dragging a link or picture from the page itself is not an import.
  const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files')
  const dropProps = {
    onDragOver: (event: DragEvent) => { if (!hasFiles(event)) return; event.preventDefault(); setDragging(true) },
    onDragLeave: (event: DragEvent) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false) },
    onDrop: (event: DragEvent) => { if (!hasFiles(event)) return; event.preventDefault(); setDragging(false); void importFiles(event.dataTransfer.files) },
  }

  return { inputRef, imports: Object.values(imports), dragging, dropProps, importFiles, pickFiles: () => inputRef.current?.click() }
}
