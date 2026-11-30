import { ActionIcon, Group, Tooltip } from '@mantine/core';
import { IconPencil, IconTrash } from '@tabler/icons-react';

interface RowActionsProps {
  /** Nome do registro, usado nos rótulos acessíveis ("Editar ICET"). */
  itemLabel: string;
  onEdit: () => void;
  onDelete: () => void;
}

/** Ações de editar e excluir exibidas na última coluna das listagens. */
export function RowActions({ itemLabel, onEdit, onDelete }: RowActionsProps) {
  return (
    <Group gap={4} wrap="nowrap" justify="flex-end" onClick={(event) => event.stopPropagation()}>
      <Tooltip label="Editar">
        <ActionIcon
          variant="subtle"
          color="brand"
          size="sm"
          onClick={onEdit}
          aria-label={`Editar ${itemLabel}`}
        >
          <IconPencil size={17} />
        </ActionIcon>
      </Tooltip>
      <Tooltip label="Excluir">
        <ActionIcon
          variant="subtle"
          color="statusRed"
          size="sm"
          onClick={onDelete}
          aria-label={`Excluir ${itemLabel}`}
        >
          <IconTrash size={17} />
        </ActionIcon>
      </Tooltip>
    </Group>
  );
}
