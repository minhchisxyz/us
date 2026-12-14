import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Been Together',
    short_name: 'Been Together',
    description: 'How long we have been together',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#000000',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    screenshots: [
      {
        src: '/desktop_background.jpg',
        sizes: '2880x1800',
        type: 'image/jpeg',
        form_factor: 'wide',
        label: 'Been Together on desktop',
      },
      {
        src: '/mobile_background.jpg',
        sizes: '1672x3624',
        type: 'image/jpeg',
        form_factor: 'narrow',
        label: 'Been Together on mobile',
      },
    ],
  }
}
