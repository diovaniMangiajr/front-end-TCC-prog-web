import { ReactNode } from 'react';
import { Card, Group, Text } from '@mantine/core';
import classes from '../DashboardPage.module.css';

interface KpiCardProps {
  label: string;
  value: number | string;
  subtitle?: string;
  icon: ReactNode;
  accentColor: string;
  onClick?: () => void;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function KpiCard({
  label,
  value,
  subtitle,
  icon,
  accentColor,
  onClick,
}: KpiCardProps) {
  return (
    <Card
      component="article"
      p="md"
      className={classes.kpiCard}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <div>
          <Text size="xs" fw={600} c="dimmed" tt="uppercase">
            {label}
          </Text>
          <Text fz={28} fw={700} mt={4} className="mono">
            {value}
          </Text>
          {subtitle ? (
            <Text size="xs" c="dimmed" mt={4}>
              {subtitle}
            </Text>
          ) : null}
        </div>
        <div
          className={classes.iconBox}
          style={{
            backgroundColor: hexToRgba(accentColor, 0.14),
            color: accentColor,
          }}
        >
          {icon}
        </div>
      </Group>
    </Card>
  );
}
