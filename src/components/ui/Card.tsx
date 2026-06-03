import { type HTMLAttributes, type ReactNode } from 'react';
import styles from './Card.module.css';

type CardVariant = 'default' | 'solid' | 'outlined';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';

const paddingMap: Record<CardPadding, string> = {
  none: styles.padNone,
  sm: styles.padSm,
  md: styles.padMd,
  lg: styles.padLg,
};

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  hoverable?: boolean;
  glowing?: boolean;
  padding?: CardPadding;
  children: ReactNode;
}

export default function Card({
  variant = 'default',
  hoverable = false,
  glowing = false,
  padding = 'md',
  children,
  className,
  ...props
}: CardProps) {
  const classNames = [
    styles.card,
    styles[variant],
    paddingMap[padding],
    hoverable ? styles.hoverable : '',
    glowing ? styles.glowing : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classNames} {...props}>
      {children}
    </div>
  );
}
