"use client"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { stickers as stickerCatalog } from "@/lib/stickers"

interface PlacedSticker {
  img: HTMLImageElement
  x: number
  y: number
  width: number
  height: number
  dragging: boolean
}

export default function EditorPage() {
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const initialized = useRef(false)
  const [image, setImage] = useState<string | null>(null)
  const [stickers, setStickers] = useState<PlacedSticker[]>([])
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [selectedSticker, setSelectedSticker] = useState<PlacedSticker | null>(null)

  const WIDTH = 1176
  const HEIGHT = 1470

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const dataURL = localStorage.getItem('photoStrip')
    if (dataURL) {
      setImage(dataURL)
    } else {
      alert("No photo found!")
      router.replace('/')
    }
  }, [])

  useEffect(() => {
    if (image && canvasRef.current) {
      drawCanvas()
    }
  }, [image, stickers])

  const drawCanvas = () => {
    if (!canvasRef.current || !image) return

    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    const finalImage = new window.Image() as HTMLImageElement
    finalImage.src = image
    finalImage.onload = () => {
      ctx.clearRect(0, 0, WIDTH, HEIGHT)
      ctx.drawImage(finalImage, 0, 0, WIDTH, HEIGHT)
      stickers.forEach(sticker => {
        ctx.drawImage(sticker.img, sticker.x, sticker.y, sticker.width, sticker.height)
      })
    }

    if (finalImage.complete && finalImage.naturalWidth > 0) {
      // If the image was cached and loads synchronously
      finalImage.onload!(null as unknown as Event)
    }
  }

  const addStickerFromCatalog = (src: string) => {
    const img = new window.Image() as HTMLImageElement
    img.crossOrigin = "anonymous"
    img.onload = () => {
      const targetWidth = 200
      const aspect = img.width / img.height
      const width = targetWidth
      const height = Math.round(targetWidth / aspect)
      const sticker: PlacedSticker = {
        img,
        x: Math.round(WIDTH / 2 - width / 2),
        y: Math.round(HEIGHT / 2 - height / 2),
        width,
        height,
        dragging: false
      }
      setStickers(prev => [...prev, sticker])
    }
    img.src = src
  }

  const getPointerPos = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 }

    const rect = canvasRef.current.getBoundingClientRect()
    const scaleX = canvasRef.current.width / rect.width
    const scaleY = canvasRef.current.height / rect.height

    let clientX, clientY

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else if ('clientX' in e) {
      clientX = e.clientX
      clientY = e.clientY
    } else {
      return { x: 0, y: 0 }
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    }
  }

  const pointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    const { x: mouseX, y: mouseY } = getPointerPos(e)

    for (let i = stickers.length - 1; i >= 0; i--) {
      const s = stickers[i]
      if (mouseX >= s.x && mouseX <= s.x + s.width &&
        mouseY >= s.y && mouseY <= s.y + s.height) {
        setSelectedSticker(s)
        s.dragging = true
        setDragOffset({ x: mouseX - s.x, y: mouseY - s.y })

        // Bring sticker to front
        const newStickers = [...stickers]
        newStickers.splice(i, 1)
        newStickers.push(s)
        setStickers(newStickers)

        e.preventDefault()
        break
      }
    }
  }

  const pointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!selectedSticker || !selectedSticker.dragging) return

    const { x: mouseX, y: mouseY } = getPointerPos(e)
    selectedSticker.x = mouseX - dragOffset.x
    selectedSticker.y = mouseY - dragOffset.y
    setStickers([...stickers])
    e.preventDefault()
  }

  const pointerUp = () => {
    if (selectedSticker) {
      selectedSticker.dragging = false
    }
    setSelectedSticker(null)
  }

  const resetStickers = () => {
    setStickers([])
  }

  const downloadPhoto = () => {
    if (!canvasRef.current) return

    canvasRef.current.toBlob(blob => {
      if (blob) {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = 'fish-photobooth.png'
        a.click()
      }
    }, 'image/png')
  }

  if (!image) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col items-center pt-4 pb-8">
      <div
        className="w-80 aspect-[517/68] bg-cover bg-no-repeat bg-center mx-auto mb-4"
        style={{
          backgroundImage: "url('/yeti.png')"
        }}
      />
      <div className="flex flex-col items-center justify-start w-[30vw] gap-4 mt-8 p-0">
        <div className="flex flex-col items-center justify-start w-full gap-1 mt-0 p-0">
          <h1 className="text-[#555555] font-[Castoro] text-base font-normal">Add Stickers!</h1>
          <p className="text-xs text-[#666] mt-[-8px]">(drag to reposition)</p>
          <div className="grid grid-cols-6 gap-2 w-full">
            {stickerCatalog.map((s) => (
              <button
                key={s.id}
                onClick={() => addStickerFromCatalog(s.src)}
                className="w-full aspect-square bg-white border border-gray-300 rounded hover:bg-gray-50 overflow-hidden"
                title={s.name}
              >
                <img src={s.src} alt={s.name} className="w-full h-full object-contain pointer-events-none" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="relative mt-5 w-[30vw] max-w-[90vw] flex justify-center items-center">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          className="w-full h-auto bg-white cursor-grab block"
          onMouseDown={pointerDown}
          onMouseMove={pointerMove}
          onMouseUp={pointerUp}
          onMouseLeave={pointerUp}
          onTouchStart={pointerDown}
          onTouchMove={pointerMove}
          onTouchEnd={pointerUp}
          onTouchCancel={pointerUp}
        />
      </div>

      {/* Button Container */}
      <div className="flex flex-row items-center justify-center gap-5 pt-8">
        <Button
          onClick={downloadPhoto}
          className="flex justify-center items-center cursor-pointer transition-all bg-blue-500 text-white px-6 py-2 
          border-blue-600 rounded-sm
          border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
          active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
        >
          Download
        </Button>
        <Button
          onClick={() => router.push('/')}
            className="flex justify-center items-center cursor-pointer transition-all bg-blue-500 text-white px-6 py-2 
            border-blue-600 rounded-sm
            border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
            active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
        >
          Home
        </Button>
      </div>
    </div>
  )
}
