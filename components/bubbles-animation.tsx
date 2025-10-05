"use client"

import { useEffect } from "react"

export function BubblesAnimation() {
  useEffect(() => {
    const bubbleContainer = document.querySelector(".bubble-container")
    if (!bubbleContainer) return

    const bubbleImages = [
      "/assets/fish-photobooth/camerapage/bubbles/bubble4.png",
      "/assets/fish-photobooth/camerapage/bubbles/bubble1.png",
      "/assets/fish-photobooth/camerapage/bubbles/bubble2.png",
      "/assets/fish-photobooth/camerapage/bubbles/bubble3.png",
      "/assets/fish-photobooth/camerapage/bubbles/bubble4.png",
      "/assets/fish-photobooth/camerapage/bubbles/bubble5.png",
      "/assets/fish-photobooth/camerapage/bubbles/bubble4.png"
    ]

    function createBubble() {
      const bubble = document.createElement("img")
      const randomIndex = Math.floor(Math.random() * bubbleImages.length)
      bubble.src = bubbleImages[randomIndex]
      bubble.classList.add("bubble")

      // Randomize position, size, and animation duration
      bubble.style.left = Math.random() * 100 + "vw"
      const size = 20 + Math.random() * 20
      bubble.style.width = size + "px"

      const duration = 12 + Math.random() * 8 // 12–20s
      bubble.style.animationDuration = duration + "s"

      // Randomize final opacity (0.2 to 1)
      const finalOpacity = 0.2 + Math.random() * 0.8
      bubble.addEventListener("animationend", () => {
        bubble.style.opacity = finalOpacity.toString()
      })

      bubbleContainer.appendChild(bubble)

      // Remove bubble after animation ends
      setTimeout(() => bubble.remove(), duration * 1000)
    }

    const interval = setInterval(createBubble, 400)

    return () => {
      clearInterval(interval)
    }
  }, [])

  return null
}

