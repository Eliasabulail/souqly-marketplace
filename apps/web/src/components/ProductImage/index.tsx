import { styles } from "./ProductImage.styles";
import type { ProductImageProps } from "./ProductImage.types";
import { useProductImage } from "./useProductImage";

export function ProductImage({
  imageUrl,
  gradient,
  emoji,
  alt,
  className = "",
  emojiClassName = styles.defaultEmoji,
}: ProductImageProps) {
  const { hasImage, src } = useProductImage(imageUrl);
  if (hasImage) {
    return (
      <div className={`${styles.photoWrap} ${className}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={styles.photo}
        />
      </div>
    );
  }
  return (
    <div className={`${styles.placeholder} ${gradient} ${className}`} aria-label={alt} role="img">
      <span className={`${emojiClassName} ${styles.emoji}`}>{emoji}</span>
    </div>
  );
}
