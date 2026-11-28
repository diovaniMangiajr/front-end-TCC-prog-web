import { Card, Stack, Text, Title } from '@mantine/core';

export function DepartamentosPage() {
  return (
    <Card p="lg">
      <Stack gap="xs">
        <Title order={2}>Departamentos</Title>
        <Text size="sm" c="dimmed">
          Módulo de cadastro e gestão de departamentos em desenvolvimento.
        </Text>
      </Stack>
    </Card>
  );
}
