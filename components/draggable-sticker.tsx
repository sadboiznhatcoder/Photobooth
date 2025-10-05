"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DraggableElement {
  id: string
  type: "sticker" | "frame"
  content: string
  x: number
  y: number
  scale: number
  rotation: number
}

interface DraggableStickerProps {
  element: DraggableElement
  onUpdate: (id: string, updates: Partial<DraggableElement>) => void
  onRemove: (id: string) => void
  containerRef: React.RefObject<HTMLDivElement>
}

export function DraggableSticker({ element, onUpdate, onRemove, containerRef }: DraggableStickerProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const elementRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return

      const containerRect = containerRef.current.getBoundingClientRect()
      const newX = ((e.clientX - containerRect.left - dragStart.x) / containerRect.width) * 100
      const newY = ((e.clientY - containerRect.top - dragStart.y) / containerRect.height) * 100

      onUpdate(element.id, {
        x: Math.max(0, Math.min(95, newX)),
        y: Math.max(0, Math.min(95, newY)),
      })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isDragging, dragStart, element.id, onUpdate, containerRef])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!elementRef.current || !containerRef.current) return

    const elementRect = elementRef.current.getBoundingClientRect()
    const containerRect = containerRef.current.getBoundingClientRect()

    setDragStart({
      x: e.clientX - elementRect.left,
      y: e.clientY - elementRect.top,
    })
    setIsDragging(true)
    e.preventDefault()
  }

  return (
    <div
      ref={elementRef}
      className="absolute cursor-move group"
      style={{
        left: `${element.x}%`,
        top: `${element.y}%`,
        transform: `scale(${element.scale}) rotate(${element.rotation}deg)`,
        transformOrigin: "top left",
      }}
      onMouseDown={handleMouseDown}
    >
      {element.type === "sticker" && <div className="text-6xl select-none pointer-events-none">{element.content}</div>}

      {element.type === "frame" && (
        <img
          src={element.content || "/placeholder.svg"}
          alt="Frame"
          className="w-full h-full object-contain select-none pointer-events-none"
          draggable={false}
        />
      )}

      <Button
        size="icon"
        variant="destructive"
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => {
          e.stopPropagation()
          onRemove(element.id)
        }}
      >
        <X className="w-3 h-3" />
      </Button>
    </div>
  )
}
