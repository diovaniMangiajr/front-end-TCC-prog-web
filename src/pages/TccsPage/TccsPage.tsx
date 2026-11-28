import { Card, Stack, Text, Title } from '@mantine/core';

export function TccsPage() {
  return (
    <Card p="lg">
      <Stack gap="xs">
        <Title order={2}>Trabalhos de Conclusão de Curso (TCCs)</Title>
        <Text size="sm" c="dimmed">
          Listagem, busca e filtros de TCCs serão implementados na Fase 2.
        </Text>
      </Stack>
    </Card>
  );
}
