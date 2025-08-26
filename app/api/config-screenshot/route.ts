import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const targetUrl = searchParams.get("url")
  const apiKey = searchParams.get("key")

  if (!targetUrl) {
    return NextResponse.json({ error: "URL parameter is required" }, { status: 400 })
  }

  // If user provides their own API key, use it with screenshotmachine
  if (apiKey) {
    try {
      const apiUrl = `https://api.screenshotmachine.com/?key=${apiKey}&url=${encodeURIComponent(targetUrl)}&dimension=1200x800&format=png`

      const response = await fetch(apiUrl)

      if (response.ok && response.headers.get("content-type")?.includes("image")) {
        const imageBuffer = await response.arrayBuffer()
        return new NextResponse(imageBuffer, {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=3600",
            "Access-Control-Allow-Origin": "*",
          },
        })
      }
    } catch (error) {
      console.log("API key screenshot failed:", error)
    }
  }

  return NextResponse.json({
    message: "To use real screenshots, sign up for a free API key",
    services: [
      {
        name: "screenshotmachine.com",
        signup: "https://screenshotmachine.com/",
        usage: `/api/config-screenshot?url=${encodeURIComponent(targetUrl)}&key=YOUR_API_KEY`,
      },
      {
        name: "microlink.io",
        signup: "https://microlink.io/",
        note: "Free tier available without API key",
      },
    ],
  })
}
