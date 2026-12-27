"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"

const formats = ["image/jpeg", "image/png", "image/webp"]
export const maxImageBytes = 4 * 1024 * 1024
export const imageSizeError = "The image must be 4 MiB or smaller."

export function ImagePicker({ image, onChange, label = "Image (optional)" }: {
  image?: File
  onChange: (image?: File) => void
  label?: string
}) {
  const picker = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string>()
  const [error, setError] = useState("")

  useEffect(() => {
    if (!image) {
      setPreview(undefined)
      return
    }
    const url = URL.createObjectURL(image)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [image])

  function select(file?: File) {
    const input = picker.current!
    let message = ""
    if (file && (!formats.includes(file.type) || !file.size)) message = "Choose a JPEG, PNG, or WebP image."
    if (file && file.size > maxImageBytes) message = imageSizeError
    input.setCustomValidity(message)
    setError(message)
    onChange(message ? undefined : file)
  }

  return (
    <div className="min-w-0 space-y-2 sm:col-span-2">
      <label className="grid gap-2 text-sm font-medium">
        {label}
        <input ref={picker} type="file" name="image" accept={formats.join(",")}
          aria-describedby="image-help" aria-invalid={!!error}
          className="w-full min-w-0 rounded-xl border p-2 text-sm file:mr-3 file:rounded-lg file:bg-primary/10 file:px-3 file:py-2 file:text-primary"
          onChange={(event) => select(event.target.files?.[0])} />
      </label>
      <p id="image-help" className="text-xs text-muted-foreground">JPEG, PNG, or WebP · Up to 4 MiB</p>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {image && preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Selected image preview" className="h-40 w-full rounded-xl bg-primary/5 object-contain"
          onError={() => {
            const message = "This image couldn’t be displayed. Choose another file."
            picker.current?.setCustomValidity(message)
            setError(message)
          }} />
      )}
      {(image || error) && (
        <Button type="button" variant="outline" className="h-10" onClick={() => {
          picker.current!.value = ""
          select()
          picker.current!.focus()
        }}>Remove image</Button>
      )}
    </div>
  )
}
