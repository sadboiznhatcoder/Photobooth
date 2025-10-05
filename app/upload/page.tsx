"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
// Removed next/image import to avoid constructor name collision

export default function UploadPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [photoStage, setPhotoStage] = useState(0) // 0 = top, 1 = bottom, 2 = done
  const [readyButtonVisible, setReadyButtonVisible] = useState(false)

  const WIDTH = 1176
  const HEIGHT = 1470
  const HALF = HEIGHT / 2

  useEffect(() => {
    // Clear local storage on page load
    localStorage.removeItem('photoStrip')
  }, [])

  const drawPhoto = (img: HTMLImageElement) => {
    if (!canvasRef.current) return

    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    const yOffset = photoStage === 0 ? 0 : HALF

    const imgAspect = img.width / img.height
    const targetAspect = WIDTH / HALF

    let sx: number = 0
    let sy: number = 0
    let sw: number = img.width
    let sh: number = img.height

    if (imgAspect > targetAspect) {
      // Crop sides
      sh = img.height
      sw = img.height * targetAspect
      sx = (img.width - sw) / 2
      sy = 0
    } else {
      // Crop top/bottom
      sw = img.width
      sh = img.width / targetAspect
      sx = 0
      sy = (img.height - sh) / 2
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, yOffset, WIDTH, HALF)

    const newStage = photoStage + 1
    setPhotoStage(newStage)

    if (newStage === 2) {
      finalizePhotoStrip()
    }
  }

  const finalizePhotoStrip = () => {
    if (!canvasRef.current) return

    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    const frame = new window.Image() as HTMLImageElement
    frame.onload = () => {
      ctx.drawImage(frame, 0, 0, WIDTH, HEIGHT)
      setReadyButtonVisible(true)
    }
    frame.src = '/frames/photo-frame.png'
  }

  const handleReady = () => {
    if (!canvasRef.current) return

    const dataURL = canvasRef.current.toDataURL('image/png')
    localStorage.setItem('photoStrip', dataURL)
    router.push('/editor')
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const objectUrl = URL.createObjectURL(file)
    const img = new window.Image() as HTMLImageElement
    img.onload = () => {
      drawPhoto(img)
      URL.revokeObjectURL(objectUrl)
    }
    img.src = objectUrl

    // Reset input so same file can be uploaded again if needed
    e.target.value = ''
  }

  return (
    <div className="min-h-screen bg-[#eee] flex flex-col items-center justify-center pb-8 pt-4">
      <div 
          className="w-80 aspect-[517/68] bg-cover bg-no-repeat bg-center mx-auto mb-4"
          style={{
            backgroundImage: "url('/yeti.png')"
          }}
        />
      <div className="relative w-[60vmin] max-w-[588px] aspect-[588/735] bg-[#D5E8EB] overflow-hidden">
        <div className="absolute top-0 left-0 z-[100] w-full aspect-[588/735] overflow-hidden pointer-events-none">
        </div>
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          className="w-full h-full block"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />
        <img
          className="absolute top-0 left-0 border-1 border-black w-full h-full pointer-events-none z-[3]"
          src="/frames/photo-frame.png"
          alt="frame overlay"
        />
      </div>

      {/* Controls */}
      <div className="mt-5 flex gap-3 justify-center">
        <Button
          onClick={() => fileInputRef.current?.click()}
          className="flex justify-center items-center cursor-pointer transition-all bg-blue-500 text-white px-6 py-2 
          border-blue-600 rounded-sm
          border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
          active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
        >
          Upload Photo
        </Button>

        {readyButtonVisible && (
          <Button
            onClick={handleReady}
            className="flex justify-center items-center cursor-pointer transition-all bg-blue-500 text-white px-6 py-2 
            border-blue-600 rounded-sm
            border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
            active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
          >
            Ready
          </Button>
        )}
      </div>
    </div>
  )
}
