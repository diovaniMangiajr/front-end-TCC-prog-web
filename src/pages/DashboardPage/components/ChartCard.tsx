import { ReactNode } from 'react';
import { Card, Stack, Text } from '@mantine/core';
import classes from '../DashboardPage.module.css';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: ReactNode;
}

export function ChartCard({
  title,
  subtitle,
  isEmpty = false,
  emptyMessage = 'Sem dados disponíveis para este indicador.',
  children,
}: ChartCardProps) {
  return (
    <Card component="article" p="lg" className={classes.chartCard}>
      <Stack gap="xs" h="100%">
        <header>
          <Text fw={600} size="sm">
            {title}
          </Text>
          {subtitle ? (
            <Text size="xs" c="dimmed">
              {subtitle}
            </Text>
          ) : null}
        </header>

        {isEmpty ? (
          <Stack align="center" justify="center" mih={200}>
            <Text size="sm" c="dimmed">
              {emptyMessage}
            </Text>
          </Stack>
        ) : (
          children
        )}
      </Stack>
    </Card>
  );
}
