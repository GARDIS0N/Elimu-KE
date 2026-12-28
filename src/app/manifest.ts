import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Elimu KE — Kenyan CBC Learning Platform',
    short_name: 'Elimu KE',
    description:
      'Kenyan CBC/CBE learning platform for learners, teachers, parents and administrators. Lessons, quizzes, revision, library and careers.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#fffdf2',
    theme_color: '#14532d',
    categories: ['education', 'kids'],
    lang: 'en-KE',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Learning Hub', url: '/learning-hub', description: 'Browse lessons by grade and learning area' },
      { name: 'Quizzes', url: '/quizzes', description: 'Practise and get instant feedback' },
      { name: 'Revision Centre', url: '/revision-centre', description: 'Strengthen your weak areas' },
    ],
  }
}
