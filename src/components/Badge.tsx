import type { ReactNode } from 'react';
import styles from './Badge.module.css';

export type BadgeVariant = 'valid' | 'warning' | 'invalid' | 'info' | 'oos' | 'neutral';

interface BadgeProps {
  variant: BadgeVariant;
  title?: string;
  icon?: ReactNode;
  /** Allow multi-line wrapping for long full-status banners (prevents 320px/drawer overflow). */
  wrap?: boolean;
  children: ReactNode;
}

export function Badge({ variant, title, icon, wrap = false, children }: BadgeProps) {
  return (
    <span
      className={`${styles.badge ?? ''} ${styles[variant] ?? ''} ${wrap ? (styles.wrap ?? '') : ''}`}
      title={title}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}
