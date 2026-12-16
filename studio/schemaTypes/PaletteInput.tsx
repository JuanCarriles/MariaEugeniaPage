/**
 * Selector de color con círculos de la paleta de marca (los mismos hex que src/styles/tokens.css).
 * Guarda el nombre del color ('nube', 'agua'…), no el hex: si la marca ajusta un tono, se actualiza solo.
 */
import { set, unset, type StringInputProps } from 'sanity';

export const PALETTE: Record<string, { title: string; hex: string }> = {
  papel: { title: 'Papel', hex: '#FFFBFD' },
  nube: { title: 'Rosa nube', hex: '#F6CFE2' },
  agua: { title: 'Agua', hex: '#CFEDEC' },
  orquidea: { title: 'Rosa orquídea', hex: '#E7A5C4' },
  laguna: { title: 'Verde laguna', hex: '#388F84' },
  profunda: { title: 'Laguna profunda', hex: '#2A6F66' },
  ciruela: { title: 'Ciruela', hex: '#3A1F33' },
};

export const paletteList = (keys: string[]) => keys.map((value) => ({ title: PALETTE[value].title, value }));

export function PaletteInput(props: StringInputProps) {
  const { value, onChange, readOnly, schemaType } = props;
  const list = (schemaType.options?.list ?? []) as { title: string; value: string }[];

  const swatch = (key: string | undefined, label: string) => {
    const selected = value === key || (!value && !key);
    const hex = key ? PALETTE[key]?.hex : undefined;
    return (
      <button
        key={key ?? 'auto'}
        type="button"
        disabled={readOnly}
        onClick={() => onChange(key ? set(key) : unset())}
        aria-pressed={selected}
        title={label}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          width: 76,
          padding: '6px 2px',
          border: 0,
          borderRadius: 8,
          background: selected ? 'rgba(42, 111, 102, 0.12)' : 'transparent',
          cursor: readOnly ? 'default' : 'pointer',
          font: 'inherit',
          color: 'inherit',
        }}
      >
        <span
          aria-hidden
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: hex ?? 'repeating-linear-gradient(45deg, #eee 0 4px, #fff 4px 8px)',
            boxShadow: selected ? '0 0 0 2px #fff, 0 0 0 4px #2A6F66' : 'inset 0 0 0 1px rgba(58, 31, 51, 0.25)',
          }}
        />
        <span style={{ fontSize: 12, lineHeight: 1.2, textAlign: 'center' }}>{label}</span>
      </button>
    );
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {swatch(undefined, 'Automático')}
      {list.map((o) => swatch(o.value, o.title))}
    </div>
  );
}
