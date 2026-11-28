import { Card, Stack, Text, Title } from '@mantine/core';

export function DashboardPage() {
  return (
    <Card p="lg">
      <Stack gap="xs">
        <Title order={2}>Dashboard</Title>
        <Text size="sm" c="dimmed">
          Visão geral de estatísticas e indicadores de TCCs em desenvolvimento.
        </Text>
      </Stack>
    </Card>
  );
}
