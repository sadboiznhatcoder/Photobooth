"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export default function MenuPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col items-center pt-4 pb-8">

      {/* Menu Container */}
      <div className="flex flex-col items-center justify-start w-[37.75rem] h-screen gap-3 mt-12 p-0">
        {/* Menu Header */}
        <div 
          className="w-80 aspect-[517/68] bg-cover bg-no-repeat bg-center mx-auto mb-4"
          style={{
            backgroundImage: "url('/yeti.png')"
          }}
        />

        {/* Menu Buttons */}
        <Button 
          size="lg" 
          className="flex justify-center items-center cursor-pointer transition-all bg-blue-500 text-white px-6 py-2 
border-blue-600 rounded-sm
border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
          onClick={() => router.push("/camera")}
        >
          Take photos
        </Button>

        <Button 
          size="lg" 
          className="flex justify-center items-center cursor-pointer transition-all bg-blue-500 text-white px-6 py-2 
          border-blue-600 rounded-sm
          border-b-[4px] hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[6px]
          active:border-b-[2px] active:brightness-90 active:translate-y-[2px]"
          onClick={() => router.push("/upload")}
        >
          Upload photos
        </Button>
      </div>
    </div>
  )
}

