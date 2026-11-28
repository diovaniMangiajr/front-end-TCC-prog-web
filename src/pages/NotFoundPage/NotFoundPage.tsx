import { Button, Card, Stack, Text, Title } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Card component="section" aria-labelledby="titulo-404" p="xl" maw={520} mx="auto" mt="xl">
      <Stack align="center" gap="sm" ta="center">
        <Text fz={42} fw={700} c="dimmed" className="mono" lh={1}>
          404
        </Text>
        <Title order={2} id="titulo-404">
          Página não encontrada
        </Title>
        <Text size="sm" c="dimmed">
          O endereço acessado não existe ou foi movido.
        </Text>
        <Button
          mt="xs"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate('/')}
        >
          Voltar ao Dashboard
        </Button>
      </Stack>
    </Card>
  );
}
