
export interface Sticker {
  id: string
  name: string
  src: string
  category: "sea" | "nature" | "fun"
}

export const stickers: Sticker[] = [
  { id: "yeti", name: "Yeti", src: "/stickers/yeti.png", category: "fun" },
  { id: "eye", name: "Eye", src: "/stickers/eye.png", category: "fun" },
  { id: "bird", name: "Bird", src: "/stickers/bird.png", category: "fun" },
  { id: "nepal", name: "Nepal", src: "/stickers/nepal.png", category: "fun" },
]

export const frames = [
  { id: "yeti", name: "Yeti Frame", src: "/frames/yeti-frame.png" },
  { id: "nepal", name: "Nepal Frame", src: "/frames/nepal-frame.png" },
]
