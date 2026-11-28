import { Card, Stack, Text, Title } from '@mantine/core';

export function ProfessoresPage() {
  return (
    <Card p="lg">
      <Stack gap="xs">
        <Title order={2}>Professores</Title>
        <Text size="sm" c="dimmed">
          Módulo de cadastro e gestão de professores (Trilha B).
        </Text>
      </Stack>
    </Card>
  );
}
