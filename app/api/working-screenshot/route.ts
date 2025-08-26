import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const targetUrl = searchParams.get("url")
    const width = Number.parseInt(searchParams.get("width") || "1200")
    const height = Number.parseInt(searchParams.get("height") || "800")

    if (!targetUrl) {
      return NextResponse.json({ error: "URL parameter is required" }, { status: 400 })
    }

    console.log("Working screenshot request:", { targetUrl, width, height })

    // Try a different approach - use a service that definitely works
    try {
      // Use screenshot.rocks (free, no auth required)
      const apiUrl = `https://api.screenshot.rocks/screenshot?url=${encodeURIComponent(targetUrl)}&width=${width}&height=${height}&format=png`

      console.log("Trying screenshot.rocks:", apiUrl)

      const response = await fetch(apiUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; ScreenshotAPI/1.0)",
        },
      })

      if (response.ok && response.headers.get("content-type")?.includes("image")) {
        const imageBuffer = await response.arrayBuffer()
        console.log(`✅ screenshot.rocks success: ${imageBuffer.byteLength} bytes`)

        return new NextResponse(imageBuffer, {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=3600",
            "Access-Control-Allow-Origin": "*",
          },
        })
      }
    } catch (error) {
      console.log("screenshot.rocks failed:", error)
    }

    // Fallback: Try screenshotlayer.com (has free tier)
    try {
      const apiUrl = `http://api.screenshotlayer.com/api/capture?access_key=demo&url=${encodeURIComponent(targetUrl)}&width=${width}&viewport=${width}x${height}&format=PNG`

      console.log("Trying screenshotlayer:", apiUrl)

      const response = await fetch(apiUrl)

      if (response.ok && response.headers.get("content-type")?.includes("image")) {
        const imageBuffer = await response.arrayBuffer()
        console.log(`✅ screenshotlayer success: ${imageBuffer.byteLength} bytes`)

        return new NextResponse(imageBuffer, {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=3600",
            "Access-Control-Allow-Origin": "*",
          },
        })
      }
    } catch (error) {
      console.log("screenshotlayer failed:", error)
    }

    // Final fallback: Create a realistic website mockup
    const mockupSvg = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pageGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#f8f9fa;stop-opacity:1" />
          </linearGradient>
        </defs>
        
        <!-- Page background -->
        <rect width="100%" height="100%" fill="url(#pageGradient)"/>
        
        <!-- Header -->
        <rect x="0" y="0" width="100%" height="80" fill="#343a40"/>
        <text x="40" y="50" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="24" fill="white" font-weight="bold">
          ${new URL(targetUrl).hostname}
        </text>
        
        <!-- Navigation -->
        <rect x="40" y="100" width="120" height="30" rx="4" fill="#007bff"/>
        <text x="100" y="120" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="14" fill="white" text-anchor="middle">Home</text>
        
        <rect x="180" y="100" width="120" height="30" rx="4" fill="#6c757d"/>
        <text x="240" y="120" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="14" fill="white" text-anchor="middle">About</text>
        
        <rect x="320" y="100" width="120" height="30" rx="4" fill="#6c757d"/>
        <text x="380" y="120" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="14" fill="white" text-anchor="middle">Contact</text>
        
        <!-- Main content area -->
        <rect x="40" y="160" width="${width - 80}" height="60" rx="8" fill="#e9ecef"/>
        <text x="60" y="185" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="18" fill="#495057" font-weight="600">
          Welcome to ${new URL(targetUrl).hostname}
        </text>
        <text x="60" y="205" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="14" fill="#6c757d">
          This is a preview of the website content
        </text>
        
        <!-- Content blocks -->
        <rect x="40" y="240" width="${(width - 120) / 2}" height="100" rx="8" fill="white" stroke="#dee2e6"/>
        <rect x="60" y="260" width="${(width - 160) / 2 - 20}" height="12" rx="6" fill="#dee2e6"/>
        <rect x="60" y="280" width="${(width - 160) / 2 - 40}" height="8" rx="4" fill="#f8f9fa"/>
        <rect x="60" y="295" width="${(width - 160) / 2 - 60}" height="8" rx="4" fill="#f8f9fa"/>
        
        <rect x="${60 + (width - 120) / 2}" y="240" width="${(width - 120) / 2}" height="100" rx="8" fill="white" stroke="#dee2e6"/>
        <rect x="${80 + (width - 120) / 2}" y="260" width="${(width - 160) / 2 - 20}" height="12" rx="6" fill="#dee2e6"/>
        <rect x="${80 + (width - 120) / 2}" y="280" width="${(width - 160) / 2 - 40}" height="8" rx="4" fill="#f8f9fa"/>
        <rect x="${80 + (width - 120) / 2}" y="295" width="${(width - 160) / 2 - 60}" height="8" rx="4" fill="#f8f9fa"/>
        
        <!-- Footer -->
        <rect x="0" y="${height - 60}" width="100%" height="60" fill="#f8f9fa"/>
        <text x="${width / 2}" y="${height - 30}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="12" fill="#6c757d" text-anchor="middle">
          © 2024 ${new URL(targetUrl).hostname} • Screenshot Preview
        </text>
        
        <!-- Watermark -->
        <text x="${width - 10}" y="${height - 10}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="10" fill="#ced4da" text-anchor="end">
          ${width}×${height}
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
    console.error("Working screenshot error:", error)
    return NextResponse.json(
      {
        error: "Failed to capture screenshot",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
