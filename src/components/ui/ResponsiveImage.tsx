'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface ResponsiveImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string
  alt: string
  className?: string
  width?: number | string
  height?: number | string
  priority?: boolean
  fill?: boolean
  sizes?: string
}


/**
 * Story 11.2: Responsive Image Component
 * Uses <picture> element to provide WebP support with JPEG fallback
 * and handles responsive delivery correctly at the edge.
 */
export function ResponsiveImage({
  src,
  alt,
  className,
  width,
  height,
  priority = false,
  fill = false,
  sizes,
  ...props
}: ResponsiveImageProps) {
  // Extract file path without extension for local assets
  // For external assets like Supabase, we can use transformation parameters
  const isExternal = src.startsWith('http') || src.startsWith('https')
  const isSupabase = src.includes('supabase.co')
  
  let webpSrcSet = ''
  if (isSupabase) {
    // Supabase transformation for webp
    webpSrcSet = `${src}${src.includes('?') ? '&' : '?'}format=webp`
  } else if (!isExternal) {
    const baseSrc = src.replace(/\.(jpg|jpeg|png)$/i, '')
    webpSrcSet = `${baseSrc}.webp`
  }

  const containerClasses = cn(
    "relative overflow-hidden",
    fill ? "absolute inset-0 h-full w-full" : "block",
    className
  )

  const imgClasses = cn(
    "h-full w-full object-cover",
    fill ? "absolute inset-0" : "",
    className
  )

  return (
    <picture className={containerClasses}>
      {/* WebP Source - Modern browsers (NFR29) */}
      {webpSrcSet && (
        <source 
          srcSet={webpSrcSet} 
          type="image/webp"
          sizes={sizes}
        />
      )}
      {/* Fallback Image - Supporting older browsers */}
      <img
        src={src}
        alt={alt}
        width={!fill ? width : undefined}
        height={!fill ? height : undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={imgClasses}
        sizes={sizes}
        {...props}
      />
    </picture>
  )
}


