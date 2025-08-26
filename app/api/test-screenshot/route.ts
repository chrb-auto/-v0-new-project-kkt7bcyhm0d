import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const targetUrl = searchParams.get("url") || "https://example.com"

    console.log("Test screenshot for:", targetUrl)

    // Use screenshotapi.net for testing
    const apiUrl = `https://screenshotapi.net/api/v1/screenshot?url=${encodeURIComponent(targetUrl)}&width=1200&height=800&output=image&file_type=png&wait_for_event=load`

    const response = await fetch(apiUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })

    if (response.ok) {
      const imageBuffer = await response.arrayBuffer()
      return new NextResponse(imageBuffer, {
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=3600",
          "Access-Control-Allow-Origin": "*",
        },
      })
    }

    // Fallback placeholder
    const placeholderSvg = `
      <svg width="1200" height="800" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#f0f0f0"/>
        <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="24" fill="#666" text-anchor="middle" dy=".3em">
          Test Screenshot
        </text>
        <text x="50%" y="60%" font-family="Arial, sans-serif" font-size="14" fill="#999" text-anchor="middle" dy=".3em">
          ${targetUrl}
        </text>
      </svg>
    `

    return new NextResponse(placeholderSvg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=300",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (error) {
    console.error("Test screenshot error:", error)
    return NextResponse.json(
      {
        error: "Failed to capture test screenshot",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
