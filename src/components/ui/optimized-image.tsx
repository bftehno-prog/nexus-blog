'use client'

import Image from 'next/image'
import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface OptimizedImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  fill?: boolean
  className?: string
  containerClassName?: string
  priority?: boolean
  sizes?: string
  quality?: number
  placeholder?: 'blur' | 'empty'
  blurDataURL?: string
  onLoad?: () => void
  onError?: () => void
}

// Simple blur placeholder for images
const shimmer = (w: number, h: number) => `
<svg width="${w}" height="${h}" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="g">
      <stop stop-color="#1a1a1a" offset="20%" />
      <stop stop-color="#2a2a2a" offset="50%" />
      <stop stop-color="#1a1a1a" offset="70%" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#1a1a1a" />
  <rect id="r" width="${w}" height="${h}" fill="url(#g)" />
  <animate xlink:href="#r" attributeName="x" from="-${w}" to="${w}" dur="1s" repeatCount="indefinite"  />
</svg>`

const toBase64 = (str: string) =>
  typeof window === 'undefined'
    ? Buffer.from(str).toString('base64')
    : window.btoa(str)

// Default blur placeholder
const defaultBlurDataURL = `data:image/svg+xml;base64,${toBase64(shimmer(16, 16))}`

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  fill = false,
  className,
  containerClassName,
  priority = false,
  sizes,
  quality = 85,
  placeholder = 'blur',
  blurDataURL = defaultBlurDataURL,
  onLoad,
  onError,
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [isInView, setIsInView] = useState(priority) // Load immediately if priority
  const imgRef = useRef<HTMLDivElement>(null)

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (priority) return // Skip observer for priority images

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      {
        rootMargin: '100px', // Start loading 100px before image enters viewport
        threshold: 0.01,
      }
    )

    if (imgRef.current) {
      observer.observe(imgRef.current)
    }

    return () => observer.disconnect()
  }, [priority])

  const handleLoad = () => {
    setIsLoaded(true)
    onLoad?.()
  }

  const handleError = () => {
    setHasError(true)
    onError?.()
  }

  // Error state - show placeholder
  if (hasError) {
    return (
      <div
        ref={imgRef}
        className={cn(
          'bg-[var(--bg-secondary)] flex items-center justify-center',
          containerClassName
        )}
      >
        <span className="text-[var(--fg-muted)] text-sm">Failed to load</span>
      </div>
    )
  }

  return (
    <div
      ref={imgRef}
      className={cn(
        'relative overflow-hidden',
        !isLoaded && 'animate-pulse bg-[var(--bg-secondary)]',
        containerClassName
      )}
    >
      {/* Placeholder */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-[var(--bg-secondary)]" />
      )}

      {/* Actual Image */}
      {isInView && (
        <Image
          src={src}
          alt={alt}
          width={fill ? undefined : width}
          height={fill ? undefined : height}
          fill={fill}
          className={cn(
            'transition-opacity duration-500',
            isLoaded ? 'opacity-100' : 'opacity-0',
            className
          )}
          priority={priority}
          sizes={sizes}
          quality={quality}
          placeholder={placeholder}
          blurDataURL={blurDataURL}
          onLoad={handleLoad}
          onError={handleError}
          loading={priority ? 'eager' : 'lazy'}
        />
      )}
    </div>
  )
}

// Gallery component with optimized images
interface GalleryImage {
  src: string
  alt: string
  width?: number
  height?: number
}

interface ImageGalleryProps {
  images: GalleryImage[]
  className?: string
  columns?: 2 | 3 | 4
}

export function ImageGallery({ images, className, columns = 3 }: ImageGalleryProps) {
  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }

  return (
    <div className={cn('grid gap-4', gridCols[columns], className)}>
      {images.map((image, index) => (
        <OptimizedImage
          key={`${image.src}-${index}`}
          src={image.src}
          alt={image.alt}
          width={image.width || 400}
          height={image.height || 300}
          containerClassName="aspect-video rounded-lg overflow-hidden"
          className="object-cover hover:scale-105 transition-transform duration-300"
          quality={80}
          sizes={`(max-width: 640px) 100vw, (max-width: 1024px) 50vw, ${Math.round(100 / columns)}vw`}
        />
      ))}
    </div>
  )
}

// Responsive hero image component
interface HeroImageProps {
  src: string
  alt: string
  className?: string
  overlay?: boolean
  overlayOpacity?: number
}

export function HeroImage({
  src,
  alt,
  className,
  overlay = true,
  overlayOpacity = 0.5,
}: HeroImageProps) {
  return (
    <div className={cn('relative w-full h-full overflow-hidden', className)}>
      <OptimizedImage
        src={src}
        alt={alt}
        fill
        containerClassName="absolute inset-0"
        className="object-cover"
        priority
        quality={90}
        sizes="100vw"
      />
      {overlay && (
        <div
          className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] to-transparent"
          style={{ opacity: overlayOpacity }}
        />
      )}
    </div>
  )
}
