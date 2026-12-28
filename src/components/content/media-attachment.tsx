'use client'

import { useEffect, useState } from 'react'
import { Download, ExternalLink, FileText, Film, Image as ImageIcon, Link2, Music, Volume2 } from 'lucide-react'
import { Alert, Badge, Skeleton, buttonClass } from '@/components/ui'
import { formatBytes, isUploadKind, isValidHttpUrl } from '@/lib/content'
import { getMediaBlob } from '@/lib/media-store'
import type { ResourceAttachment } from '@/lib/types'
import { cn } from '@/lib/utils'

const KIND_ICON = {
  pdf: FileText,
  image: ImageIcon,
  video_upload: Film,
  audio_upload: Music,
  video_link: Film,
  audio_link: Volume2,
  link: Link2,
} as const

function safeFileName(attachment: ResourceAttachment): string {
  return (attachment.fileName || attachment.title || 'resource').replace(/[\\/:*?"<>|]+/g, '-')
}

/**
 * Renders one attachment. Uploaded files are stored as blobs in IndexedDB and
 * loaded on demand with an object URL; external links open the original page
 * (embeds are only rendered when an administrator marked the link as embeddable).
 */
export function MediaAttachment({ attachment }: { attachment: ResourceAttachment }) {
  const [url, setUrl] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const uploaded = isUploadKind(attachment.kind) || Boolean(attachment.blobKey)
  const Icon = KIND_ICON[attachment.kind] ?? FileText

  useEffect(() => {
    if (!attachment.blobKey) return
    let cancelled = false
    let objectUrl: string | null = null
    setLoadError(null)
    setUrl(null)
    getMediaBlob(attachment.blobKey)
      .then((blob) => {
        if (cancelled) return
        if (!blob) {
          setLoadError('The uploaded file is not available on this device. It may have been added on another device or cleared from browser storage.')
          return
        }
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      })
      .catch(() => {
        if (!cancelled) setLoadError('Could not load this file from local browser storage.')
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [attachment.blobKey])

  const validExternal = !uploaded && isValidHttpUrl(attachment.url)

  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2/50 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700 dark:bg-forest-900/50 dark:text-forest-200">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-fg">{attachment.title}</p>
            <p className="text-[11px] text-muted">
              {uploaded
                ? `${attachment.mimeType || 'File'}${typeof attachment.sizeBytes === 'number' ? ` • ${formatBytes(attachment.sizeBytes)}` : ''}${attachment.fileName ? ` • ${attachment.fileName}` : ''}`
                : attachment.embed
                  ? 'External embed'
                  : 'External link'}
            </p>
          </div>
        </div>
        {attachment.embed && !uploaded ? (
          <Badge tone="info">Authorised embed</Badge>
        ) : attachment.kind === 'video_upload' || attachment.kind === 'audio_upload' || attachment.kind === 'video_link' || attachment.kind === 'audio_link' ? (
          <Badge tone="neutral">{attachment.kind.startsWith('video') ? 'Video' : 'Audio'}</Badge>
        ) : null}
      </figcaption>

      <div className="p-4">
        {uploaded ? (
          loadError ? (
            <Alert tone="warning" title="File unavailable">
              {loadError}
            </Alert>
          ) : !url ? (
            <Skeleton className="h-40 w-full" />
          ) : attachment.kind === 'image' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={attachment.altText || attachment.title}
              className="mx-auto max-h-[520px] w-auto max-w-full rounded-xl bg-surface-2 object-contain"
            />
          ) : attachment.kind === 'video_upload' ? (
            <video src={url} controls preload="metadata" className="max-h-[520px] w-full rounded-xl bg-black">
              Your browser cannot play this video. <a href={url}>Download it instead</a>.
            </video>
          ) : attachment.kind === 'audio_upload' ? (
            <audio src={url} controls preload="metadata" className="w-full">
              Your browser cannot play this audio. <a href={url}>Download it instead</a>.
            </audio>
          ) : (
            <div className="space-y-3">
              <iframe src={`${url}#toolbar=1&view=FitH`} title={attachment.title} className="h-[440px] w-full rounded-xl border border-line bg-surface-2 sm:h-[560px]" />
              <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'sm')}>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Open PDF in a new tab
              </a>
            </div>
          )
        ) : validExternal ? (
          <div className="space-y-3">
            {attachment.embed && (attachment.kind === 'video_link' || attachment.kind === 'audio_link') ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-line bg-black">
                <iframe
                  src={attachment.url}
                  title={attachment.title}
                  className="h-full w-full"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <a href={attachment.url} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'sm')}>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Open {attachment.title}
              </a>
              <span className="text-[11px] text-muted">Opens in a new tab on the original website.</span>
            </div>
          </div>
        ) : (
          <Alert tone="warning" title="Link unavailable">
            This attachment does not have a valid http(s) address.
          </Alert>
        )}

        {attachment.caption ? <p className={cn('mt-3 text-xs leading-relaxed text-muted')}>{attachment.caption}</p> : null}
        {uploaded && url ? (
          <div className="mt-3">
            <a href={url} download={safeFileName(attachment)} className={buttonClass('ghost', 'sm')}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download {attachment.fileName || 'file'}
            </a>
          </div>
        ) : null}
      </div>
    </figure>
  )
}
