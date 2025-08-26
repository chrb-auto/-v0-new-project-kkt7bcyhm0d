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

    // Try multiple free services without API keys
    const services = [
      // Service 1: screenshot.guru (free, no auth)
      {
        name: "screenshot.guru",
        url: `https://api.screenshot.guru/screenshot?url=${encodeURIComponent(targetUrl)}&width=${width}&height=${height}&format=png&delay=2000&full_page=false`,
      },
      // Service 2: screenshotmachine.com (free tier)
      {
        name: "screenshotmachine",
        url: `https://api.screenshotmachine.com/?key=demo&url=${encodeURIComponent(targetUrl)}&dimension=${width}x${height}&format=png&delay=2000`,
      },
      // Service 3: htmlcsstoimage.com (free demo)
      {
        name: "htmlcsstoimage",
        url: "https://hcti.io/v1/image",
        method: "POST",
        body: {
          url: targetUrl,
          viewport_width: width,
          viewport_height: height,
          device_scale: 1,
          ms_delay: 2000,
        },
      },
    ]

    for (const service of services) {
      try {
        console.log(`Trying ${service.name} for ${targetUrl}`)

        let response
        if (service.method === "POST") {
          response = await fetch(service.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "User-Agent": "Mozilla/5.0 (compatible; ScreenshotBot/1.0)",
            },
            body: JSON.stringify(service.body),
          })
        } else {
          response = await fetch(service.url, {
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; ScreenshotBot/1.0)",
              Accept: "image/png,image/*,*/*",
            },
          })
        }

        console.log(`${service.name} response:`, response.status, response.headers.get("content-type"))

        if (response.ok) {
          const contentType = response.headers.get("content-type")

          if (service.name === "htmlcsstoimage") {
            try {
              const data = await response.json()
              if (data.url) {
                const imageResponse = await fetch(data.url)
                if (imageResponse.ok) {
                  const imageBuffer = await imageResponse.arrayBuffer()
                  console.log(`✅ Success with ${service.name}`)
                  return new NextResponse(imageBuffer, {
                    headers: {
                      "Content-Type": "image/png",
                      "Cache-Control": "public, max-age=3600",
                      "Access-Control-Allow-Origin": "*",
                    },
                  })
                }
              }
            } catch (e) {
              console.log(`${service.name} JSON parse failed:`, e)
            }
          } else if (contentType?.includes("image")) {
            const imageBuffer = await response.arrayBuffer()
            if (imageBuffer.byteLength > 1000) {
              // Make sure we got a real image, not an error page
              console.log(`✅ Success with ${service.name}, size: ${imageBuffer.byteLength} bytes`)
              return new NextResponse(imageBuffer, {
                headers: {
                  "Content-Type": contentType,
                  "Cache-Control": "public, max-age=3600",
                  "Access-Control-Allow-Origin": "*",
                },
              })
            }
          }
        }

        console.log(`❌ ${service.name} failed: ${response.status} ${response.statusText}`)
      } catch (error) {
        console.log(`❌ ${service.name} error:`, error)
        continue
      }
    }

    // If all services fail, return a high-quality placeholder
    const placeholderSvg = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#f8f9fa;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#e9ecef;stop-opacity:1" />
          </linearGradient>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#00000020"/>
          </filter>
        </defs>
        
        <!-- Background -->
        <rect width="100%" height="100%" fill="url(#bg)"/>
        
        <!-- Browser window -->
        <rect x="40" y="40" width="${width - 80}" height="${height - 80}" rx="12" fill="white" filter="url(#shadow)" stroke="#dee2e6" stroke-width="1"/>
        
        <!-- Browser header -->
        <rect x="40" y="40" width="${width - 80}" height="50" rx="12" fill="#f8f9fa" stroke="#dee2e6" stroke-width="1"/>
        <rect x="40" y="78" width="${width - 80}" height="1" fill="#dee2e6"/>
        
        <!-- Traffic lights -->
        <circle cx="65" cy="65" r="6" fill="#ff5f57"/>
        <circle cx="85" cy="65" r="6" fill="#ffbd2e"/>
        <circle cx="105" cy="65" r="6" fill="#28ca42"/>
        
        <!-- URL bar -->
        <rect x="130" y="55" width="${width - 200}" height="20" rx="10" fill="white" stroke="#ced4da"/>
        <text x="140" y="68" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="11" fill="#6c757d">
          ${targetUrl.length > 60 ? targetUrl.substring(0, 60) + "..." : targetUrl}
        </text>
        
        <!-- Content area -->
        <rect x="50" y="100" width="${width - 100}" height="${height - 140}" fill="#ffffff"/>
        
        <!-- Placeholder content -->
        <text x="${width / 2}" y="${height / 2 - 30}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="24" fill="#495057" text-anchor="middle" font-weight="300">
          📸 Screenshot Preview
        </text>
        <text x="${width / 2}" y="${height / 2}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="14" fill="#6c757d" text-anchor="middle">
          Screenshot services temporarily unavailable
        </text>
        <text x="${width / 2}" y="${height / 2 + 20}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="12" fill="#adb5bd" text-anchor="middle">
          ${width} × ${height} • ${new Date().toLocaleDateString()}
        </text>
        
        <!-- Loading animation -->
        <g transform="translate(${width / 2 - 15}, ${height / 2 + 40})">
          <circle cx="5" cy="5" r="3" fill="#007bff">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" begin="0s"/>
          </circle>
          <circle cx="15" cy="5" r="3" fill="#007bff">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" begin="0.5s"/>
          </circle>
          <circle cx="25" cy="5" r="3" fill="#007bff">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" begin="1s"/>
          </circle>
        </g>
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
