import { Card, Group, Stack, Text, Timeline, Title } from '@mantine/core';
import { IconArrowRight, IconHistory } from '@tabler/icons-react';
import { StatusBadge } from '../../../components/StatusBadge';
import { useHistoricoStatus } from '../../../hooks/useHistoricoStatus';

interface HistoricoStatusCardProps {
  tccId: number;
}

const formatadorDataHora = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

/** Linha do tempo das alterações de status registradas neste navegador (localStorage). */
export function HistoricoStatusCard({ tccId }: HistoricoStatusCardProps) {
  const registros = useHistoricoStatus(tccId);

  return (
    <Card component="section" p="lg" aria-labelledby="tcc-detalhe-historico">
      <Stack gap="md">
        <div>
          <Title order={3} id="tcc-detalhe-historico">
            Histórico de status
          </Title>
          <Text size="xs" c="dimmed">
            Alterações registradas neste navegador.
          </Text>
        </div>

        {registros.length === 0 ? (
          <Group gap={6} c="dimmed" wrap="nowrap">
            <IconHistory size={16} />
            <Text size="sm" c="dimmed">
              Nenhuma alteração registrada ainda.
            </Text>
          </Group>
        ) : (
          <Timeline bulletSize={12} lineWidth={2} active={0}>
            {registros.map((registro, indice) => (
              <Timeline.Item
                key={`${registro.em}-${indice}`}
                title={
                  <Group gap={6} wrap="wrap">
                    <StatusBadge status={registro.de} />
                    <IconArrowRight
                      size={14}
                      color="var(--mantine-color-dimmed)"
                      aria-label="para"
                    />
                    <StatusBadge status={registro.para} />
                  </Group>
                }
              >
                <Text size="xs" c="dimmed" mt={4}>
                  <time dateTime={registro.em}>
                    {formatadorDataHora.format(new Date(registro.em))}
                  </time>
                  {registro.origem === 'massa' ? ' · alteração em massa' : ''}
                </Text>
              </Timeline.Item>
            ))}
          </Timeline>
        )}
      </Stack>
    </Card>
  );
}
