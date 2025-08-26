import { NextResponse } from "next/server"

export async function GET() {
  const services = [
    {
      name: "screenshot.guru",
      url: "https://api.screenshot.guru/screenshot?url=https://example.com&width=400&height=300&format=png",
      free: true,
    },
    {
      name: "screenshotmachine",
      url: "https://api.screenshotmachine.com/?key=demo&url=https://example.com&dimension=400x300&format=png",
      free: true,
    },
    {
      name: "htmlcsstoimage",
      url: "https://hcti.io/v1/image",
      free: true,
      method: "POST",
    },
  ]

  const results = []

  for (const service of services) {
    try {
      let response
      if (service.method === "POST") {
        response = await fetch(service.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: "https://example.com" }),
        })
      } else {
        response = await fetch(service.url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; TestBot/1.0)",
          },
        })
      }

      results.push({
        name: service.name,
        status: response.status,
        available: response.ok,
        contentType: response.headers.get("content-type"),
      })
    } catch (error) {
      results.push({
        name: service.name,
        status: "error",
        available: false,
        error: error instanceof Error ? error.message : "Unknown error",
      })
    }
  }

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    services: results,
  })
}
