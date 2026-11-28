interface SkeletonProps {
  /** Ancho CSS (p. ej. "40%", "120px"). Por defecto ocupa el 100%. */
  width?: string;
  /** Alto CSS. Por defecto 0.75rem (línea de texto). */
  height?: string;
  className?: string;
}

/** Bloque de carga con animación de shimmer. */
export function Skeleton({ width = '100%', height, className = '' }: SkeletonProps) {
  return <div className={`skeleton ${className}`.trim()} style={{ width, height }} />;
}

interface TableSkeletonProps {
  /** Número de filas esqueleto. */
  rows?: number;
  /** Número de columnas por fila. */
  columns?: number;
}

/** Esqueleto de tabla: cabecera + filas de carga, para listados. */
export function TableSkeleton({ rows = 5, columns = 4 }: TableSkeletonProps) {
  return (
    <div className="table-wrap" aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="skeleton-row">
          {Array.from({ length: columns }).map((__, colIndex) => (
            <div
              key={colIndex}
              className="skeleton skeleton-text"
              style={{ width: colIndex === 0 ? '28%' : '100%', marginBottom: 0, height: '0.8rem' }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Esqueleto de varias líneas de texto, para fichas y paneles de detalle. */
export function TextSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div aria-busy="true" aria-live="polite">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="skeleton skeleton-text"
          style={{ width: index === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}
