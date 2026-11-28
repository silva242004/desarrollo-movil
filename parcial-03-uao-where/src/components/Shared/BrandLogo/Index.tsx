import styles from './Index.module.scss';

export default function BrandLogo({ size = 'md', light = false }: { size?: 'sm' | 'md' | 'lg'; light?: boolean }) {
  return (
    <div className={[styles.logo, styles[size], light && styles.light].filter(Boolean).join(' ')}>
      <svg viewBox="0 0 24 24" className={styles.pin} aria-hidden="true">
        <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Z" />
        <circle cx="12" cy="9" r="2.6" />
      </svg>
      <span>
        UAO <strong>Where</strong>
      </span>
    </div>
  );
}
