import styles from './Skeleton.module.css';

type SkeletonVariant = 'text' | 'circular' | 'rectangular';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  variant?: SkeletonVariant;
  count?: number;
}

export default function Skeleton({
  width,
  height,
  variant = 'text',
  count = 1,
}: SkeletonProps) {
  const style: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  if (count === 1) {
    return (
      <div
        className={`${styles.skeleton} ${styles[variant]}`}
        style={style}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className={styles.container} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={`${styles.skeleton} ${styles[variant]}`}
          style={style}
        />
      ))}
    </div>
  );
}
