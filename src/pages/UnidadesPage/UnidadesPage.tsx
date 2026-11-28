import { Card, Stack, Text, Title } from '@mantine/core';

export function UnidadesPage() {
  return (
    <Card p="lg">
      <Stack gap="xs">
        <Title order={2}>Unidades Acadêmicas</Title>
        <Text size="sm" c="dimmed">
          Módulo de cadastro e gestão de unidades acadêmicas em desenvolvimento.
        </Text>
      </Stack>
    </Card>
  );
}
