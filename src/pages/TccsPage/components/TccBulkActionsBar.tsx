import { Button, Group, Menu, Text } from '@mantine/core';
import { IconChevronDown, IconTrash, IconX } from '@tabler/icons-react';
import { STATUS_OPTIONS, StatusTCC } from '../../../types/choices';
import classes from '../TccsPage.module.css';

interface TccBulkActionsBarProps {
  selectedCount: number;
  loading: boolean;
  onChangeStatus: (status: StatusTCC) => void;
  onRequestDelete: () => void;
  onClearSelection: () => void;
}

export function TccBulkActionsBar({
  selectedCount,
  loading,
  onChangeStatus,
  onRequestDelete,
  onClearSelection,
}: TccBulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <Group
      justify="space-between"
      wrap="wrap"
      gap="sm"
      className={classes.bulkBar}
      role="region"
      aria-label="Ações em massa para TCCs selecionados"
    >
      <Text size="sm" fw={500}>
        {selectedCount}{' '}
        {selectedCount === 1 ? 'TCC selecionado' : 'TCCs selecionados'}
      </Text>

      <Group gap="xs" wrap="wrap">
        <Menu shadow="md" width={200} disabled={loading}>
          <Menu.Target>
            <Button
              size="xs"
              variant="light"
              rightSection={<IconChevronDown size={14} />}
              loading={loading}
            >
              Alterar status
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Definir status para todos</Menu.Label>
            {STATUS_OPTIONS.map((option) => (
              <Menu.Item
                key={option.value}
                onClick={() => onChangeStatus(option.value)}
              >
                {option.label}
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>

        <Button
          size="xs"
          variant="light"
          color="statusRed"
          leftSection={<IconTrash size={14} />}
          onClick={onRequestDelete}
          disabled={loading}
        >
          Excluir selecionados
        </Button>

        <Button
          size="xs"
          variant="subtle"
          leftSection={<IconX size={14} />}
          onClick={onClearSelection}
          disabled={loading}
        >
          Limpar seleção
        </Button>
      </Group>
    </Group>
  );
}
