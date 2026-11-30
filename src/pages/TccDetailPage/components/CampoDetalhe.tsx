import { ReactNode } from 'react';
import { Stack, Text } from '@mantine/core';

interface CampoDetalheProps {
  rotulo: string;
  children: ReactNode;
}

/** Par rótulo/valor usado nos cartões da página de detalhe. */
export function CampoDetalhe({ rotulo, children }: CampoDetalheProps) {
  return (
    <Stack gap={2}>
      <Text size="xs" fw={600} c="dimmed" tt="uppercase">
        {rotulo}
      </Text>
      {children}
    </Stack>
  );
}
