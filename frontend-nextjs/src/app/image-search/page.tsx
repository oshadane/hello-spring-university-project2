'use client';

import { useEffect, useState } from 'react';
import { Camera, ImageIcon, Lock, Sparkles, Zap } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ImageAnalysisCard } from '@/components/image-search/ImageAnalysisCard';
import { ImageSearchEmptyState } from '@/components/image-search/ImageSearchEmptyState';
import { ImageSearchErrorState } from '@/components/image-search/ImageSearchErrorState';
import { ImageSearchResultGrid } from '@/components/image-search/ImageSearchResultGrid';
import { ImageUploadDropzone } from '@/components/image-search/ImageUploadDropzone';
import { imageSearchService } from '@/services/imageSearchService';
import { useAuth } from '@/hooks/useAuth';
import { ImageSearchResponse } from '@/types/imageSearch';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const GUEST_SESSION_STORAGE_KEY = 'hello-spring-image-search-guest-session-id';

interface PageError {
  title: string;
  message: string;
  canRetry: boolean;
}

function createClientId(prefix: string): string {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return `${prefix}-${window.crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getGuestSessionId(): string {
  if (typeof window === 'undefined') {
    return createClientId('image-guest');
  }

  const existing = window.localStorage.getItem(GUEST_SESSION_STORAGE_KEY);
  if (existing) {
    return existing;
  }

  const guestSessionId = createClientId('image-guest');
  window.localStorage.setItem(GUEST_SESSION_STORAGE_KEY, guestSessionId);
  return guestSessionId;
}

function getStatus(error: unknown): number | null {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    return typeof status === 'number' ? status : null;
  }

  return null;
}

function getErrorMessage(error: unknown): string | null {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return null;
}

function buildSearchError(error: unknown): PageError {
  const status = getStatus(error);
  const message = getErrorMessage(error);

  if (status === 503 || status === 502 || message?.toLowerCase().includes('unavailable')) {
    return {
      title: 'Visual search is temporarily unavailable',
      message: 'Visual search is temporarily unavailable because the AI image service is not running yet. Please try again later.',
      canRetry: true,
    };
  }

  if (status === 400) {
    return {
      title: 'Image could not be analyzed',
      message: message || 'Please upload a JPG, PNG, or WebP image under 5MB.',
      canRetry: false,
    };
  }

  return {
    title: 'Image search failed',
    message: message || 'Something went wrong while analyzing your image. Please try again.',
    canRetry: true,
  };
}

function validateImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Please upload a JPG, PNG, or WebP image.';
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Please upload an image smaller than 5MB.';
  }

  return null;
}

function AnalyzingState() {
  return (
    <section className="img-search-section-enter mx-auto w-full max-w-6xl overflow-hidden rounded-xl border border-base-200/70 bg-white shadow-sm">
      <div className="img-search-analyzing-shimmer px-5 py-6 sm:px-7 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div className="img-search-pulse-ring flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--spring-green)]/15 text-[var(--spring-olive)]">
            <span className="loading loading-spinner loading-md" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]">
              AI Analysis
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-base-content sm:text-xl">
              Finding similar catalogue pieces&hellip;
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-base-content/50">
              Your image is being analyzed by our AI to match textures, silhouettes, and patterns.
            </p>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 w-full bg-base-200/40">
        <div
          className="h-full rounded-r-full bg-gradient-to-r from-[var(--spring-green)] to-[var(--spring-olive)]"
          style={{
            animation: 'imgSearchShimmer 1.8s ease-in-out infinite',
            width: '60%',
          }}
        />
      </div>
    </section>
  );
}

const FEATURE_CARDS = [
  {
    icon: ImageIcon,
    title: 'Multiple Formats',
    description: 'JPG, PNG, and WebP supported up to 5MB',
  },
  {
    icon: Lock,
    title: 'Private & Secure',
    description: 'Images stay in your browser for preview only',
  },
  {
    icon: Zap,
    title: 'AI Powered',
    description: 'Smart matching finds the closest styles in our collection',
  },
];

export default function ImageSearchPage() {
  const { role, isLoggedIn } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<PageError | null>(null);
  const [result, setResult] = useState<ImageSearchResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelect = (file: File) => {
    const error = validateImage(file);
    setSearchError(null);
    setResult(null);

    if (error) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(null);
      setPreviewUrl(null);
      setValidationError(error);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
      return objectUrl;
    });
    setValidationError(null);
  };

  const handleClear = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setValidationError(null);
    setSearchError(null);
    setResult(null);
  };

  const handleSearch = async () => {
    if (!selectedFile || isAnalyzing) {
      return;
    }

    const error = validateImage(selectedFile);
    if (error) {
      setValidationError(error);
      return;
    }

    const guestSessionId = !isLoggedIn || role !== 'CUSTOMER'
      ? getGuestSessionId()
      : undefined;

    setIsAnalyzing(true);
    setValidationError(null);
    setSearchError(null);
    setResult(null);

    try {
      const response = await imageSearchService.searchByImage(
        selectedFile,
        guestSessionId
      );

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Unable to analyze this image.');
      }

      setResult({
        ...response.data,
        results: response.data.results || [],
      });
    } catch (errorResponse) {
      setSearchError(buildSearchError(errorResponse));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const hasSuccessfulResult = Boolean(result && previewUrl);
  const hasNoResults = Boolean(result && result.results.length === 0);

  return (
    <div className="min-h-screen bg-[#fafbf9]">
      <Navbar />

      <main className="px-4 py-8 sm:px-6 sm:py-10 md:px-8 lg:px-12 xl:px-16">
        {/* Hero */}
        <section className="img-search-hero mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--spring-green)]/15 text-[var(--spring-olive)] sm:h-14 sm:w-14">
            <Camera className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-bold tracking-tight text-[var(--spring-olive)] sm:text-3xl md:text-4xl">
            Visual Fashion Discovery
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-base-content/55 sm:text-base sm:leading-7">
            Transform your inspiration into conscious reality. Upload any style reference, and our AI will analyze textures, silhouettes, and patterns to find the perfect sustainable match.
          </p>
        </section>

        <div className="space-y-6 sm:space-y-8">
          <ImageUploadDropzone
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            error={validationError}
            isAnalyzing={isAnalyzing}
            onFileSelect={handleFileSelect}
            onClear={handleClear}
            onSearch={handleSearch}
          />

          {isAnalyzing && <AnalyzingState />}

          {searchError && (
            <ImageSearchErrorState
              title={searchError.title}
              message={searchError.message}
              onRetry={searchError.canRetry ? handleSearch : undefined}
              isRetrying={isAnalyzing}
            />
          )}

          {hasSuccessfulResult && previewUrl && (
            <ImageAnalysisCard result={result as ImageSearchResponse} previewUrl={previewUrl} />
          )}

          {hasNoResults ? (
            <ImageSearchEmptyState />
          ) : (
            result && <ImageSearchResultGrid results={result.results} />
          )}

          {/* Feature info cards */}
          {!selectedFile && !result && !searchError && (
            <section className="img-search-section-enter mx-auto grid w-full max-w-6xl gap-3 sm:grid-cols-3 sm:gap-4">
              {FEATURE_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="group flex items-start gap-3.5 rounded-xl border border-base-200/70 bg-white/70 p-4 shadow-sm transition-all duration-200 hover:border-[var(--spring-green)]/40 hover:bg-white hover:shadow-md sm:flex-col sm:items-center sm:p-5 sm:text-center"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--spring-green)]/10 text-[var(--spring-olive)] transition-colors group-hover:bg-[var(--spring-green)]/20 sm:h-10 sm:w-10">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-base-content/70 sm:text-[13px]">
                        {card.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-4 text-base-content/40 sm:text-xs sm:leading-5">
                        {card.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
