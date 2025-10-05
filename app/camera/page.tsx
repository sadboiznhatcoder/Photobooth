"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import NextImage from "next/image"
import { useEffect, useRef, useState } from "react"
import { BubblesAnimation } from "@/components/bubbles-animation"

export default function CameraPage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [photoStage, setPhotoStage] = useState(0) // 0 = top, 1 = bottom, 2 = done
  const [countdown, setCountdown] = useState(0)
  const [showCountdown, setShowCountdown] = useState(false)

  const WIDTH = 1176
  const HEIGHT = 1470
  const HALF = HEIGHT / 2

  useEffect(() => {
    setupCamera()
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  const setupCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 2560 },
          height: { ideal: 1440 },
          facingMode: "user"
        },
        audio: false
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        videoRef.current.play()
        moveVideoToHalf(0)
      }
    } catch (err) {
      alert("Camera access failed: " + err)
    }
  }

  const moveVideoToHalf = (index: number) => {
    if (videoRef.current) {
      videoRef.current.style.display = 'block'
      videoRef.current.style.top = index === 0 ? '0' : '50%'
      videoRef.current.style.left = '0'
      videoRef.current.style.width = '100%'
      videoRef.current.style.height = '50%'
    }
  }

  const startCountdown = (callback: () => void) => {
    let count = 3
    setCountdown(count)
    setShowCountdown(true)

    const intervalId = setInterval(() => {
      count--
      if (count > 0) {
        setCountdown(count)
      } else {
        clearInterval(intervalId)
        setShowCountdown(false)
        callback()
      }
    }, 1000)
  }

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return

    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    const video = videoRef.current
    const yOffset = photoStage === 0 ? 0 : HALF

    const videoWidth = video.videoWidth
    const videoHeight = video.videoHeight
    const targetAspect = WIDTH / HALF
    const videoAspect = videoWidth / videoHeight

    let sx, sy, sw, sh

    if (videoAspect > targetAspect) {
      // Crop sides
      sh = videoHeight
      sw = videoHeight * targetAspect
      sx = (videoWidth - sw) / 2
      sy = 0
    } else {
      // Crop top/bottom
      sw = videoWidth
      sh = videoWidth / targetAspect
      sx = 0
      sy = (videoHeight - sh) / 2
    }

    ctx.save()
    ctx.translate(WIDTH, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, sx, sy, sw, sh, 0, yOffset, WIDTH, HALF)
    ctx.restore()

    const newStage = photoStage + 1
    setPhotoStage(newStage)

    if (newStage === 1) {
      moveVideoToHalf(1)
    } else if (newStage === 2) {
      finalizePhotoStrip()
    }
  }

  const finalizePhotoStrip = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return

    video.style.display = 'none'

    const frame = new window.Image() as HTMLImageElement
    frame.src = '/frames/photo-frame.png'

    const renderAndNavigate = () => {
      ctx.drawImage(frame, 0, 0, WIDTH, HEIGHT)

      const canvas = canvasRef.current
      if (!canvas) return

      const dataURL = canvas.toDataURL('image/png')
      try {
        localStorage.setItem('photoStrip', dataURL)
      } catch { }

      setTimeout(() => {
        router.push('/editor')
      }, 50)
    }

    frame.onload = () => {
      renderAndNavigate()
    }

    // Handle cached image where onload might not fire
    if (frame.complete && frame.naturalWidth > 0) {
      renderAndNavigate()
    }
  }

  const takePhoto = () => {
    if (photoStage > 1) return
    startCountdown(capturePhoto)
  }

  return (
    <div className="min-h-screen bg-[#eee] flex flex-col items-center justify-center pb-8 pt-4">
      <div
        className="w-80 aspect-[517/68] bg-cover bg-no-repeat bg-center mx-auto mb-4"
        style={{
          backgroundImage: "url('/yeti.png')"
        }}
      />

      {/* Photobooth Container */}
      <div className="relative w-[60vmin] max-w-[588px] aspect-[588/735] bg-[#D5E8EB] overflow-hidden">
        {/* Bubbles Container */}
        <div className="bubble-container absolute top-0 left-0 z-[100] w-full aspect-[588/735] overflow-hidden pointer-events-none">
          <BubblesAnimation />
        </div>

        {/* Countdown Timer */}
        {showCountdown && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[100] flex items-center justify-center w-[4.67rem] h-[2.8rem] p-[0.85rem] rounded-xl border-[1.36px] border-[#1E1E1E] bg-white text-[#1E1E1E] text-center font-[Castoro] text-[1.7rem] font-normal leading-none pointer-events-none">
            {countdown}
          </div>
        )}

        {/* Canvas */}
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          className="w-full h-full block"
        />

        {/* Video */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute top-0 left-0 w-full h-[50%] object-cover scale-x-[-1] z-[1] hidden"
        />

        {/* Frame Overlay */}
        <img
          className="absolute border-1 border-black top-0 left-0 w-full h-full pointer-events-none z-[3]"
          src="/frames/photo-frame.png"
          alt="frame overlay"
        />
      </div>

      {/* Controls */}
      <div className="mt-5 flex gap-3 justify-center">
        <Button
          onClick={takePhoto}
          disabled={photoStage > 1}
          className="flex justify-center items-center cursor-pointer transition-all bg-blue-500 text-white px-6 py-2 
          border-blue-600 rounded-sm
          border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
          active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
        >
          Capture
        </Button>
      </div>
    </div>
  )
}
