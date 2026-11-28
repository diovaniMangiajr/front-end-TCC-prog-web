import { ReactNode } from 'react';
import { Button, Group, Paper, Skeleton, Stack, Text } from '@mantine/core';
import { IconAlertCircle, IconFolderOff, IconRefresh } from '@tabler/icons-react';
import classes from './StateFeedback.module.css';

interface LoadingStateProps {
  rows?: number;
}

export function LoadingState({ rows = 5 }: LoadingStateProps) {
  return (
    <Paper
      p="md"
      withBorder
      radius="md"
      role="status"
      aria-busy="true"
      aria-label="Carregando dados"
    >
      <Stack gap="sm">
        <Group gap="md">
          <Skeleton height={16} width="32%" radius="sm" />
          <Skeleton height={16} width="20%" radius="sm" />
          <Skeleton height={16} width="18%" radius="sm" />
          <Skeleton height={16} width="14%" radius="sm" />
        </Group>
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} height={42} radius="sm" />
        ))}
      </Stack>
    </Paper>
  );
}

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  title = 'Nenhum registro encontrado',
  description = 'Tente ajustar os filtros de busca ou cadastre um novo item.',
  action,
}: EmptyStateProps) {
  return (
    <Paper className={classes.stateBox}>
      <Stack align="center" gap="xs">
        <IconFolderOff size={32} stroke={1.5} color="var(--mantine-color-dimmed)" />
        <Text size="sm" fw={600}>
          {title}
        </Text>
        <Text size="xs" c="dimmed" maw={360}>
          {description}
        </Text>
        {action ? <div style={{ marginTop: 8 }}>{action}</div> : null}
      </Stack>
    </Paper>
  );
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Erro ao carregar dados',
  message = 'Não foi possível comunicar com o servidor. Verifique sua conexão e tente novamente.',
  onRetry,
}: ErrorStateProps) {
  return (
    <Paper className={classes.stateBox}>
      <Stack align="center" gap="xs">
        <IconAlertCircle size={32} stroke={1.5} color="var(--app-status-3)" />
        <Text size="sm" fw={600}>
          {title}
        </Text>
        <Text size="xs" c="dimmed" maw={400}>
          {message}
        </Text>
        {onRetry ? (
          <Button
            size="xs"
            variant="outline"
            color="statusRed"
            leftSection={<IconRefresh size={14} />}
            onClick={onRetry}
            mt={4}
          >
            Tentar novamente
          </Button>
        ) : null}
      </Stack>
    </Paper>
  );
}
