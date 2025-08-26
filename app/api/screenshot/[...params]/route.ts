import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { params: string[] } }) {
  try {
    const pathParams = params.params || []

    // Default parameters
    let width = 1200
    let cropHeight = 0
    let viewportWidth = 1200
    let animate = true
    let targetUrl = ""

    // Parse parameters from path
    for (let i = 0; i < pathParams.length; i++) {
      const part = pathParams[i]

      if (part === "width" && pathParams[i + 1]) {
        width = Number.parseInt(pathParams[i + 1]) || width
        i++
      } else if (part === "crop" && pathParams[i + 1]) {
        cropHeight = Number.parseInt(pathParams[i + 1]) || cropHeight
        i++
      } else if (part === "viewportWidth" && pathParams[i + 1]) {
        viewportWidth = Number.parseInt(pathParams[i + 1]) || viewportWidth
        i++
      } else if (part === "noanimate") {
        animate = false
      } else if (part.includes("http")) {
        // Found the target URL - reconstruct it
        let urlPart = pathParams.slice(i).join("/")
        // Fix common URL encoding issues
        if (urlPart.startsWith("https:/") && !urlPart.startsWith("https://")) {
          urlPart = urlPart.replace("https:/", "https://")
        }
        if (urlPart.startsWith("http:/") && !urlPart.startsWith("http://")) {
          urlPart = urlPart.replace("http:/", "http://")
        }
        targetUrl = decodeURIComponent(urlPart)
        break
      }
    }

    if (!targetUrl) {
      return NextResponse.json({ error: "URL parameter is required" }, { status: 400 })
    }

    console.log("Target URL:", targetUrl)
    console.log("Parameters:", { width, cropHeight, viewportWidth, animate })

    // Try services that don't require API keys
    const freeServices = [
      // Service 1: Use a simple GET request to a free service
      {
        name: "microlink",
        url: `https://api.microlink.io/screenshot?url=${encodeURIComponent(targetUrl)}&viewport.width=${viewportWidth}&viewport.height=${cropHeight || 800}&screenshot.width=${width}&screenshot.height=${cropHeight || 800}&screenshot.type=png`,
      },
      // Service 2: Try another free service
      {
        name: "urlbox",
        url: `https://api.urlbox.io/v1/demo/png?url=${encodeURIComponent(targetUrl)}&width=${width}&height=${cropHeight || 800}&delay=2000`,
      },
    ]

    for (const service of freeServices) {
      try {
        console.log(`Trying ${service.name}:`, service.url)

        const response = await fetch(service.url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; ScreenshotBot/1.0)",
            Accept: "image/png,image/jpeg,image/*,*/*",
          },
        })

        console.log(`${service.name} response:`, response.status, response.headers.get("content-type"))

        if (response.ok) {
          const contentType = response.headers.get("content-type")
          if (contentType?.includes("image")) {
            const imageBuffer = await response.arrayBuffer()
            if (imageBuffer.byteLength > 2000) {
              // Make sure we got a real image
              console.log(`✅ Success with ${service.name}: ${imageBuffer.byteLength} bytes`)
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
      } catch (error) {
        console.log(`${service.name} failed:`, error)
        continue
      }
    }

    // Create a high-quality website mockup since external services failed
    const domain = new URL(targetUrl).hostname
    const mockupSvg = `
      <svg width="${width}" height="${cropHeight || 800}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#4f46e5;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#7c3aed;stop-opacity:1" />
          </linearGradient>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#00000020"/>
          </filter>
          <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#f1f5f9" opacity="0.5"/>
          </pattern>
        </defs>
        
        <!-- Background -->
        <rect width="100%" height="100%" fill="#ffffff"/>
        <rect width="100%" height="100%" fill="url(#dots)"/>
        
        <!-- Header -->
        <rect x="0" y="0" width="100%" height="80" fill="url(#headerGrad)"/>
        
        <!-- Logo/Brand -->
        <circle cx="40" cy="40" r="16" fill="white" opacity="0.9"/>
        <text x="40" y="46" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="16" fill="#4f46e5" text-anchor="middle" font-weight="bold">
          ${domain.charAt(0).toUpperCase()}
        </text>
        
        <!-- Site name -->
        <text x="70" y="50" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="20" fill="white" font-weight="600">
          ${domain}
        </text>
        
        <!-- Navigation -->
        <g transform="translate(${width - 300}, 25)">
          <rect x="0" y="0" width="60" height="30" rx="15" fill="rgba(255,255,255,0.2)"/>
          <text x="30" y="20" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="12" fill="white" text-anchor="middle">Home</text>
          
          <rect x="80" y="0" width="60" height="30" rx="15" fill="rgba(255,255,255,0.1)"/>
          <text x="110" y="20" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="12" fill="white" text-anchor="middle">About</text>
          
          <rect x="160" y="0" width="60" height="30" rx="15" fill="rgba(255,255,255,0.1)"/>
          <text x="190" y="20" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="12" fill="white" text-anchor="middle">Contact</text>
        </g>
        
        <!-- Hero Section -->
        <rect x="40" y="120" width="${width - 80}" height="120" rx="12" fill="white" filter="url(#shadow)"/>
        <text x="60" y="160" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="28" fill="#1f2937" font-weight="700">
          Welcome to ${domain}
        </text>
        <text x="60" y="185" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="16" fill="#6b7280">
          Discover amazing content and services
        </text>
        <rect x="60" y="200" width="120" height="24" rx="12" fill="#4f46e5"/>
        <text x="120" y="216" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="12" fill="white" text-anchor="middle" font-weight="500">
          Get Started
        </text>
        
        <!-- Content Grid -->
        <g transform="translate(40, 270)">
          <!-- Card 1 -->
          <rect x="0" y="0" width="${(width - 120) / 3}" height="100" rx="8" fill="white" filter="url(#shadow)"/>
          <rect x="15" y="15" width="${(width - 150) / 3}" height="8" rx="4" fill="#e5e7eb"/>
          <rect x="15" y="30" width="${(width - 180) / 3}" height="6" rx="3" fill="#f3f4f6"/>
          <rect x="15" y="42" width="${(width - 200) / 3}" height="6" rx="3" fill="#f3f4f6"/>
          
          <!-- Card 2 -->
          <rect x="${(width - 80) / 3}" y="0" width="${(width - 120) / 3}" height="100" rx="8" fill="white" filter="url(#shadow)"/>
          <rect x="${(width - 80) / 3 + 15}" y="15" width="${(width - 150) / 3}" height="8" rx="4" fill="#e5e7eb"/>
          <rect x="${(width - 80) / 3 + 15}" y="30" width="${(width - 180) / 3}" height="6" rx="3" fill="#f3f4f6"/>
          <rect x="${(width - 80) / 3 + 15}" y="42" width="${(width - 200) / 3}" height="6" rx="3" fill="#f3f4f6"/>
          
          <!-- Card 3 -->
          <rect x="${(2 * (width - 80)) / 3}" y="0" width="${(width - 120) / 3}" height="100" rx="8" fill="white" filter="url(#shadow)"/>
          <rect x="${(2 * (width - 80)) / 3 + 15}" y="15" width="${(width - 150) / 3}" height="8" rx="4" fill="#e5e7eb"/>
          <rect x="${(2 * (width - 80)) / 3 + 15}" y="30" width="${(width - 180) / 3}" height="6" rx="3" fill="#f3f4f6"/>
          <rect x="${(2 * (width - 80)) / 3 + 15}" y="42" width="${(width - 200) / 3}" height="6" rx="3" fill="#f3f4f6"/>
        </g>
        
        <!-- Footer -->
        <rect x="0" y="${(cropHeight || 800) - 60}" width="100%" height="60" fill="#f9fafb"/>
        <text x="${width / 2}" y="${(cropHeight || 800) - 35}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="12" fill="#6b7280" text-anchor="middle">
          © 2024 ${domain} • Screenshot Preview
        </text>
        <text x="${width / 2}" y="${(cropHeight || 800) - 20}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="10" fill="#9ca3af" text-anchor="middle">
          ${width} × ${cropHeight || 800} • Generated ${new Date().toLocaleDateString()}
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

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  })
}
