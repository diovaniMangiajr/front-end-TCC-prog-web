import { Card, Stack, Text, Title } from '@mantine/core';

export function DashboardPage() {
  return (
    <Card p="lg">
      <Stack gap="xs">
        <Title order={2}>Dashboard</Title>
        <Text size="sm" c="dimmed">
          Estatísticas e gráficos de TCCs serão implementados na Fase 2.
        </Text>
      </Stack>
    </Card>
  );
}
