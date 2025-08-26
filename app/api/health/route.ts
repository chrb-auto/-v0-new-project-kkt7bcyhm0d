import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Test external screenshot service
    const testUrl =
      "https://screenshotapi.net/api/v1/screenshot?url=https://example.com&width=400&height=300&output=image&file_type=png"

    const response = await fetch(testUrl, {
      method: "HEAD", // Just check if the service is available
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })

    return NextResponse.json({
      status: response.ok ? "healthy" : "degraded",
      service: "external-screenshot-api",
      serviceAvailable: response.ok,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json(
      {
        status: "healthy", // Still healthy, just using fallback
        service: "fallback-placeholder",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    )
  }
}
