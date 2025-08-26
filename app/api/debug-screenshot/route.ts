import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const targetUrl = searchParams.get("url") || "https://example.com"

    console.log("=== DEBUG SCREENSHOT ===")
    console.log("Target URL:", targetUrl)

    // Test multiple services with detailed logging
    const services = [
      {
        name: "screenshotmachine",
        url: `https://api.screenshotmachine.com/?key=demo&url=${encodeURIComponent(targetUrl)}&dimension=800x600&format=png`,
      },
      {
        name: "screenshotapi.net",
        url: `https://screenshotapi.net/api/v1/screenshot?url=${encodeURIComponent(targetUrl)}&width=800&height=600&output=image&file_type=png`,
      },
      {
        name: "htmlcsstoimage-get",
        url: `https://hcti.io/v1/image?url=${encodeURIComponent(targetUrl)}&viewport_width=800&viewport_height=600`,
      },
    ]

    const results = []

    for (const service of services) {
      try {
        console.log(`\n--- Testing ${service.name} ---`)
        console.log("URL:", service.url)

        const response = await fetch(service.url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; ScreenshotBot/1.0)",
            Accept: "image/png,image/jpeg,image/gif,image/*,*/*",
          },
        })

        console.log("Status:", response.status)
        console.log("Headers:", Object.fromEntries(response.headers.entries()))

        const contentType = response.headers.get("content-type")
        const contentLength = response.headers.get("content-length")

        if (response.ok && contentType?.includes("image")) {
          const imageBuffer = await response.arrayBuffer()
          console.log(`✅ SUCCESS: Got ${imageBuffer.byteLength} bytes`)

          results.push({
            service: service.name,
            status: "success",
            contentType,
            size: imageBuffer.byteLength,
          })

          // Return the first successful image
          return new NextResponse(imageBuffer, {
            headers: {
              "Content-Type": contentType,
              "Cache-Control": "public, max-age=3600",
              "Access-Control-Allow-Origin": "*",
            },
          })
        } else {
          const responseText = await response.text()
          console.log(`❌ FAILED: ${response.status}`)
          console.log("Response body:", responseText.substring(0, 200))

          results.push({
            service: service.name,
            status: "failed",
            httpStatus: response.status,
            contentType,
            contentLength,
            responsePreview: responseText.substring(0, 100),
          })
        }
      } catch (error) {
        console.log(`❌ ERROR: ${service.name}:`, error)
        results.push({
          service: service.name,
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        })
      }
    }

    // If all services failed, return debug info
    return NextResponse.json({
      message: "All screenshot services failed",
      targetUrl,
      timestamp: new Date().toISOString(),
      results,
    })
  } catch (error) {
    console.error("Debug screenshot error:", error)
    return NextResponse.json(
      {
        error: "Debug failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
