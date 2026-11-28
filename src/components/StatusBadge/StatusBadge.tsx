import { useComputedColorScheme } from '@mantine/core';
import { SEMANTIC_COLORS } from '../../theme/theme';
import { STATUS_LABELS, StatusTCC } from '../../types/choices';
import classes from './StatusBadge.module.css';

interface StatusBadgeProps {
  status: StatusTCC;
  label?: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const computedColorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const isDark = computedColorScheme === 'dark';
  const colorHex = isDark ? SEMANTIC_COLORS.status.dark[status] : SEMANTIC_COLORS.status.light[status];

  return (
    <span
      className={classes.pill}
      style={{
        color: colorHex,
        backgroundColor: hexToRgba(colorHex, isDark ? 0.16 : 0.1),
        border: `1px solid ${hexToRgba(colorHex, isDark ? 0.32 : 0.22)}`,
      }}
    >
      <span className={classes.dot} style={{ backgroundColor: colorHex }} />
      {label ?? STATUS_LABELS[status] ?? status}
    </span>
  );
}
