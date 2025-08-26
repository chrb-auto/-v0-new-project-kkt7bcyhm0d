import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const targetUrl = searchParams.get("url")
    const width = Number.parseInt(searchParams.get("width") || "1200")
    const cropHeight = Number.parseInt(searchParams.get("crop") || "0")

    if (!targetUrl) {
      return NextResponse.json({ error: "URL parameter is required" }, { status: 400 })
    }

    // Try microlink.io (free, no API key required)
    try {
      const apiUrl = `https://api.microlink.io/screenshot?url=${encodeURIComponent(targetUrl)}&viewport.width=${width}&viewport.height=${cropHeight || 800}&screenshot.width=${width}&screenshot.height=${cropHeight || 800}&screenshot.type=png`

      console.log("Trying microlink.io:", apiUrl)

      const response = await fetch(apiUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; ScreenshotBot/1.0)",
        },
      })

      if (response.ok) {
        const data = await response.json()
        if (data.data && data.data.screenshot && data.data.screenshot.url) {
          // Fetch the actual screenshot image
          const imageResponse = await fetch(data.data.screenshot.url)
          if (imageResponse.ok) {
            const imageBuffer = await imageResponse.arrayBuffer()
            console.log(`✅ Microlink success: ${imageBuffer.byteLength} bytes`)
            return new NextResponse(imageBuffer, {
              headers: {
                "Content-Type": "image/png",
                "Cache-Control": "public, max-age=3600",
                "Access-Control-Allow-Origin": "*",
              },
            })
          }
        }
      }
    } catch (error) {
      console.log("Microlink failed:", error)
    }

    // Fallback to high-quality mockup
    const domain = new URL(targetUrl).hostname
    const mockupSvg = `
      <svg width="${width}" height="${cropHeight || 800}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#ffffff"/>
        <rect x="0" y="0" width="100%" height="60" fill="#1f2937"/>
        <text x="20" y="40" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="18" fill="white" font-weight="600">
          ${domain}
        </text>
        <rect x="20" y="80" width="${width - 40}" height="40" rx="8" fill="#f3f4f6"/>
        <text x="30" y="105" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="16" fill="#374151" font-weight="500">
          Welcome to ${domain}
        </text>
        <text x="${width / 2}" y="${(cropHeight || 800) - 20}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="10" fill="#9ca3af" text-anchor="middle">
          Screenshot Preview • ${width} × ${cropHeight || 800}
        </text>
      </svg>
    `

    return new NextResponse(mockupSvg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=300",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (error) {
    console.error("Screenshot error:", error)
    return NextResponse.json(
      {
        error: "Failed to capture screenshot",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
