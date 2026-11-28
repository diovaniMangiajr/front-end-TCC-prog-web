import { Card, Stack, Text, Title } from '@mantine/core';

export function CursosPage() {
  return (
    <Card p="lg">
      <Stack gap="xs">
        <Title order={2}>Cursos</Title>
        <Text size="sm" c="dimmed">
          Módulo de cadastro e gestão de cursos em desenvolvimento.
        </Text>
      </Stack>
    </Card>
  );
}
