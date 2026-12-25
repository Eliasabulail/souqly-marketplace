export interface ProductImageProps {
  imageUrl?: string | null;
  gradient: string;
  emoji: string;
  alt: string;
  /** Sizing/rounding classes supplied by the caller (dynamic composition). */
  className?: string;
  /** Emoji size class supplied by the caller (dynamic composition). */
  emojiClassName?: string;
}
