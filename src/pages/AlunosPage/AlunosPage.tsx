import { Card, Stack, Text, Title } from '@mantine/core';

export function AlunosPage() {
  return (
    <Card p="lg">
      <Stack gap="xs">
        <Title order={2}>Alunos</Title>
        <Text size="sm" c="dimmed">
          Módulo de cadastro e gestão de alunos em desenvolvimento.
        </Text>
      </Stack>
    </Card>
  );
}
