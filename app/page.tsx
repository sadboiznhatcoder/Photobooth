"use client"

import React, { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export default function HomePage() {
  const router = useRouter()
  const [currentFrame, setCurrentFrame] = useState(0)
  const directionRef = useRef(1)

  const frames = [
    "/frames/frame.png",
    "/frames/frame.png",
  ]

  useEffect(() => {
    if (frames.length <= 1) return

    const intervalId = setInterval(() => {
      setCurrentFrame(prev => {
        let next = prev + directionRef.current
        if (next >= frames.length - 1) {
          directionRef.current = -1
          next = frames.length - 1
        } else if (next <= 0) {
          directionRef.current = 1
          next = 0
        }
        return next
      })
    }, 2000)

    return () => clearInterval(intervalId)
  }, [frames.length])

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col items-center pt-4 pb-8 select-none">
      <div
        className="w-80 aspect-[517/68] bg-cover bg-no-repeat bg-center mx-auto mt-4"
        style={{ backgroundImage: "url('/yeti.png')" }}
      />
      <div className="flex flex-col items-center w-[37.75rem] gap-2 mt-0 pt-0">
        <div className="relative w-[500px] aspect-[604/574] flex flex-col justify-center items-center overflow-hidden mt-8">
          <div
            className="absolute z-[1] w-[62%] h-[93%] left-[18.9%] top-[3.5%] bg-cover bg-center bg-no-repeat transition-opacity duration-150"
            style={{
              backgroundImage: `url('/bg.png')`,
              opacity: 0.99
            }}
          />

          <div className="absolute z-[2] w-[44%] h-[58%] right-[5.8%] top-[27.9%] transform rotate-[16.52deg]">
            <Image
              key={currentFrame}
              src={frames[currentFrame]}
              alt="frame"
              fill
              draggable={false}
              className="object-contain select-none"
              onError={() => console.warn("Failed to load frame:", frames[currentFrame])}
            />
          </div>

          <div className="absolute z-[2] w-[28.6%] h-[19%] -left-[2.3%] top-[0.3%] bg-cover bg-center bg-no-repeat transform rotate-[-16.52deg]">
            <Image
              src="/mountain.png"
              alt="mountain"
              fill
              draggable={false}
              className="object-contain select-none"
            />
          </div>

          <div className="absolute z-[3] w-[42%] h-[22%] -left-[10%] top-[43.8%] bg-cover bg-center bg-no-repeat transform rotate-[-7.52deg]">
            <Image
              src="/syambu.png"
              alt="syambu"
              fill
              draggable={false}
              className="object-contain select-none"
            />
          </div>

          <div className="absolute z-[3] w-[42%] h-[17%] left-[60.4%] -top-[1.5%] bg-cover bg-center bg-no-repeat transform rotate-[7.52deg]">
            <Image
              src="/lotus.png"
              alt="lotus"
              fill
              draggable={false}
              className="object-contain select-none"
            />
          </div>

          <div className="absolute z-[3] w-[32%] h-[12%] -right-[5.9%] bottom-[1.7%] bg-cover bg-center bg-no-repeat transform rotate-[-7.52deg]">
            <Image
              src="/eye.png"
              alt="eye"
              fill
              draggable={false}
              className="object-contain select-none"
            />
          </div>
        </div>

        <div className="mt-0">
          <Button
            size="lg"
            className="flex justify-center items-center cursor-pointer transition-all bg-blue-500 text-white px-6 py-2 
              border-blue-600 rounded-sm border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
              active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
            onClick={() => router.push("/menu")}
          >
            Select
          </Button>
        </div>
      </div>
    </div>
  )
}
