interface FilterOption {
  value: string;
  label: string;
  /** Contador opcional mostrado como sufijo numérico en la pill. */
  count?: number;
}

interface FilterBarProps {
  label?: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
}

/**
 * Barra de filtros rápidos con pills. Sustituye selects sueltos por una fila
 * de opciones de un clic, al estilo Jira/Linear.
 */
export function FilterBar({ label, options, value, onChange }: FilterBarProps) {
  return (
    <div className="filter-bar" role="group" aria-label={label ?? 'Filtros'}>
      {label && <span className="filter-bar-label">{label}</span>}
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`pill${option.value === value ? ' active' : ''}`}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {typeof option.count === 'number' && <span className="pill-count">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
