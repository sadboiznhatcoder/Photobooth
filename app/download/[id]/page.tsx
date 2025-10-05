"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Download, Home, ArrowLeft } from "lucide-react"

interface DraggableElement {
  id: string
  type: "sticker" | "frame"
  content: string
  x: number
  y: number
  scale: number
  rotation: number
}

interface PhotoData {
  image: string
  elements: DraggableElement[]
  frame: string | null
}

export default function DownloadPage() {
  const params = useParams()
  const router = useRouter()
  const [photoData, setPhotoData] = useState<PhotoData | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = params.id as string
    const stored = sessionStorage.getItem(id)

    if (!stored) {
      router.push("/")
    } else {
      setPhotoData(JSON.parse(stored))
    }
  }, [params.id, router])

  const handleDownload = async () => {
    if (!canvasRef.current) return

    try {
      // Use html2canvas to capture the canvas
      const html2canvas = (await import("html2canvas")).default

      const canvas = await html2canvas(canvasRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        allowTaint: true,
      })

      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob)
          const link = document.createElement("a")
          link.href = url
          link.download = `photobooth-${Date.now()}.png`
          link.click()
          URL.revokeObjectURL(url)
        }
      })
    } catch (error) {
      console.error("[v0] Error downloading image:", error)
      alert("Failed to download image. Please try again.")
    }
  }

  if (!photoData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">{"Loading..."}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push("/editor")} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            {"Back to Editor"}
          </Button>
          <h1 className="text-2xl font-bold">{"Your Photo"}</h1>
          <Button variant="ghost" onClick={() => router.push("/")} className="gap-2">
            <Home className="w-4 h-4" />
            {"Home"}
          </Button>
        </div>

        <Card className="p-8 border-2 space-y-6">
          <div className="flex justify-center">
            <div
              ref={canvasRef}
              className="relative w-full max-w-2xl aspect-[4/3] bg-muted rounded-lg overflow-hidden"
              style={{
                backgroundImage: `url(${photoData.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {photoData.frame && (
                <img
                  src={photoData.frame || "/placeholder.svg"}
                  alt="Frame"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
                  draggable={false}
                  crossOrigin="anonymous"
                />
              )}

              {photoData.elements.map((element) => (
                <div
                  key={element.id}
                  className="absolute"
                  style={{
                    left: `${element.x}%`,
                    top: `${element.y}%`,
                    transform: `scale(${element.scale}) rotate(${element.rotation}deg)`,
                    transformOrigin: "top left",
                  }}
                >
                  {element.type === "sticker" && (
                    <div className="text-6xl select-none pointer-events-none">{element.content}</div>
                  )}
                  {element.type === "frame" && (
                    <img
                      src={element.content || "/placeholder.svg"}
                      alt="Frame"
                      className="w-full h-full object-contain select-none pointer-events-none"
                      draggable={false}
                      crossOrigin="anonymous"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <Button size="lg" onClick={handleDownload} className="gap-2">
              <Download className="w-5 h-5" />
              {"Download Photo"}
            </Button>
            <Button size="lg" variant="outline" onClick={() => router.push("/")}>
              {"Create Another"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
