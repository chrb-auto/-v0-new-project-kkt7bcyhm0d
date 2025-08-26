import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const targetUrl = searchParams.get("url") || "https://example.com"
    const width = Number.parseInt(searchParams.get("width") || "1200")
    const height = Number.parseInt(searchParams.get("height") || "800")

    console.log("Simple screenshot request:", { targetUrl, width, height })

    // Try multiple working services
    const services = [
      `https://api.screenshot.rocks/screenshot?url=${encodeURIComponent(targetUrl)}&width=${width}&height=${height}&format=png`,
      `http://api.screenshotlayer.com/api/capture?access_key=demo&url=${encodeURIComponent(targetUrl)}&width=${width}&viewport=${width}x${height}&format=PNG`,
      `https://api.screenshotmachine.com/?key=demo&url=${encodeURIComponent(targetUrl)}&dimension=${width}x${height}&format=png&delay=1000`,
    ]

    for (const apiUrl of services) {
      try {
        console.log("Trying:", apiUrl)

        const response = await fetch(apiUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; ScreenshotAPI/1.0)",
            Accept: "image/png,image/jpeg,image/gif,image/*,*/*",
          },
        })

        if (response.ok && response.headers.get("content-type")?.includes("image")) {
          const imageBuffer = await response.arrayBuffer()
          if (imageBuffer.byteLength > 1000) {
            console.log(`✅ Success with service: ${imageBuffer.byteLength} bytes`)
            return new NextResponse(imageBuffer, {
              headers: {
                "Content-Type": response.headers.get("content-type") || "image/png",
                "Cache-Control": "public, max-age=3600",
                "Access-Control-Allow-Origin": "*",
              },
            })
          }
        }
      } catch (error) {
        console.log("Service failed:", error)
        continue
      }
    }

    // Log the actual response for debugging
    // const responseText = await response.text()
    // console.log("Response body:", responseText.substring(0, 500))

    throw new Error(`Screenshot service returned an error`)
  } catch (error) {
    console.error("Simple screenshot error:", error)
    return NextResponse.json(
      {
        error: "Failed to capture screenshot",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
