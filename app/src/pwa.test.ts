import { describe, expect, it } from 'vitest'
import indexHtml from '../index.html?raw'
import manifestText from '../public/manifest.webmanifest?raw'

const manifest = JSON.parse(manifestText) as {
  name: string
  short_name: string
  start_url: string
  display: string
  icons: { src: string; sizes: string; purpose?: string }[]
}

describe('installable app', () => {
  it('has a manifest that opens full-screen from the home screen', () => {
    expect(manifest.name).toBe('Travel Assistant')
    expect(manifest.short_name).toBe('Travel')
    expect(manifest.start_url).toBe('/')
    expect(manifest.display).toBe('standalone')
  })

  it('offers 192 and 512 pixel icons, including one that can be masked', () => {
    const sizes = manifest.icons.map((icon) => icon.sizes)
    expect(sizes).toContain('192x192')
    expect(sizes).toContain('512x512')
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
  })

  it('links the manifest and an iPhone home-screen icon from the page', () => {
    expect(indexHtml).toContain('rel="manifest" href="/manifest.webmanifest"')
    expect(indexHtml).toContain('rel="apple-touch-icon"')
  })
})
