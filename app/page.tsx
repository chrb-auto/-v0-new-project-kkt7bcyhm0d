"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

export default function ScreenshotGenerator() {
  const [url, setUrl] = useState("https://example.com")
  const [width, setWidth] = useState(1200)
  const [cropHeight, setCropHeight] = useState(800)
  const [viewportWidth, setViewportWidth] = useState(1200)
  const [animate, setAnimate] = useState(true)
  const [screenshotUrl, setScreenshotUrl] = useState("")
  const [loading, setLoading] = useState(false)

  const generateScreenshot = () => {
    setLoading(true)

    // Build the API URL
    const baseUrl = window.location.origin
    const animateParam = animate ? "" : "/noanimate"
    const apiUrl = `${baseUrl}/api/screenshot/get/width/${width}/crop/${cropHeight}/viewportWidth/${viewportWidth}${animateParam}/${encodeURIComponent(url)}`

    setScreenshotUrl(apiUrl)
    setLoading(false)
  }

  const copyApiUrl = () => {
    const baseUrl = window.location.origin
    const animateParam = animate ? "" : "/noanimate"
    const apiUrl = `${baseUrl}/api/screenshot/get/width/${width}/crop/${cropHeight}/viewportWidth/${viewportWidth}${animateParam}/${encodeURIComponent(url)}`

    navigator.clipboard.writeText(apiUrl)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Website Screenshot Generator</h1>
          <p className="text-lg text-gray-600">Fast, reliable website snapshots with customizable parameters</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Generate Screenshot</CardTitle>
              <CardDescription>Configure your screenshot parameters and generate an image</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="url">Website URL</Label>
                <Input
                  id="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="width">Width</Label>
                  <Input
                    id="width"
                    type="number"
                    value={width}
                    onChange={(e) => setWidth(Number.parseInt(e.target.value) || 1200)}
                  />
                </div>
                <div>
                  <Label htmlFor="cropHeight">Crop Height</Label>
                  <Input
                    id="cropHeight"
                    type="number"
                    value={cropHeight}
                    onChange={(e) => setCropHeight(Number.parseInt(e.target.value) || 800)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="viewportWidth">Viewport Width</Label>
                <Input
                  id="viewportWidth"
                  type="number"
                  value={viewportWidth}
                  onChange={(e) => setViewportWidth(Number.parseInt(e.target.value) || 1200)}
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="animate"
                  checked={animate}
                  onChange={(e) => setAnimate(e.target.checked)}
                  className="rounded"
                />
                <Label htmlFor="animate">Enable animations</Label>
              </div>

              <div className="flex gap-2">
                <Button onClick={generateScreenshot} disabled={loading} className="flex-1">
                  {loading ? "Generating..." : "Generate Screenshot"}
                </Button>
                <Button variant="outline" onClick={copyApiUrl}>
                  Copy API URL
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>Your generated screenshot will appear here</CardDescription>
            </CardHeader>
            <CardContent>
              {screenshotUrl ? (
                <div className="space-y-4">
                  <img
                    src={screenshotUrl || "/placeholder.svg"}
                    alt="Website screenshot"
                    className="w-full border rounded-lg shadow-sm"
                    onLoad={() => setLoading(false)}
                  />
                  <div className="text-sm text-gray-600 break-all">
                    <strong>API URL:</strong> {screenshotUrl}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
                  <p className="text-gray-500">Click "Generate Screenshot" to see preview</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>API Documentation</CardTitle>
            <CardDescription>How to use the screenshot API programmatically</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="usage" className="w-full">
              <TabsList>
                <TabsTrigger value="usage">Usage</TabsTrigger>
                <TabsTrigger value="parameters">Parameters</TabsTrigger>
                <TabsTrigger value="examples">Examples</TabsTrigger>
              </TabsList>

              <TabsContent value="usage" className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Basic Usage</h3>
                  <div className="bg-gray-100 p-4 rounded-lg font-mono text-sm">
                    {`GET /api/screenshot/get/width/[WIDTH]/crop/[HEIGHT]/viewportWidth/[VIEWPORT]/[OPTIONS]/[URL]`}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Simple Example</h3>
                  <div className="bg-gray-100 p-4 rounded-lg font-mono text-sm break-all">
                    {`${typeof window !== "undefined" ? window.location.origin : ""}/api/screenshot/get/width/800/crop/600/viewportWidth/1200/https://example.com`}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="parameters" className="space-y-4">
                <div className="grid gap-4">
                  <div>
                    <Badge variant="outline">width/[NUMBER]</Badge>
                    <p className="text-sm text-gray-600 mt-1">Output image width in pixels</p>
                  </div>
                  <div>
                    <Badge variant="outline">crop/[NUMBER]</Badge>
                    <p className="text-sm text-gray-600 mt-1">Crop height in pixels (0 for full page)</p>
                  </div>
                  <div>
                    <Badge variant="outline">viewportWidth/[NUMBER]</Badge>
                    <p className="text-sm text-gray-600 mt-1">Browser viewport width</p>
                  </div>
                  <div>
                    <Badge variant="outline">noanimate</Badge>
                    <p className="text-sm text-gray-600 mt-1">Disable CSS animations and transitions</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="examples" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold">Full page screenshot:</h4>
                    <div className="bg-gray-100 p-2 rounded text-sm font-mono break-all">
                      /api/screenshot/get/width/1200/crop/0/viewportWidth/1200/https://example.com
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold">Mobile viewport:</h4>
                    <div className="bg-gray-100 p-2 rounded text-sm font-mono break-all">
                      /api/screenshot/get/width/375/crop/800/viewportWidth/375/https://example.com
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold">No animations:</h4>
                    <div className="bg-gray-100 p-2 rounded text-sm font-mono break-all">
                      /api/screenshot/get/width/1200/crop/600/viewportWidth/1200/noanimate/https://example.com
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
