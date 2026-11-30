import { MouseEvent } from 'react';
import { Group, Menu, UnstyledButton } from '@mantine/core';
import { IconCheck, IconChevronDown } from '@tabler/icons-react';
import { STATUS_LABELS, STATUS_OPTIONS, StatusTCC } from '../../types/choices';
import { StatusBadge } from '../StatusBadge';
import classes from './StatusMenu.module.css';

interface StatusMenuProps {
  status: StatusTCC;
  label?: string;
  onChange: (status: StatusTCC) => void;
  disabled?: boolean;
}

// O dropdown fica em portal, mas eventos React ainda sobem até a linha da tabela.
const pararPropagacao = (event: MouseEvent) => event.stopPropagation();

/** Badge de status clicável que abre um menu para escolher o novo status do TCC. */
export function StatusMenu({ status, label, onChange, disabled = false }: StatusMenuProps) {
  const rotuloAtual = label || STATUS_LABELS[status];

  return (
    <Menu shadow="md" width={210} position="bottom-start" disabled={disabled}>
      <Menu.Target>
        <UnstyledButton
          className={classes.target}
          onClick={pararPropagacao}
          disabled={disabled}
          aria-label={`Alterar status (atual: ${rotuloAtual})`}
        >
          <Group gap={4} wrap="nowrap">
            <StatusBadge status={status} label={rotuloAtual} />
            <IconChevronDown size={14} color="var(--mantine-color-dimmed)" />
          </Group>
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown onClick={pararPropagacao}>
        <Menu.Label>Alterar status para</Menu.Label>
        {STATUS_OPTIONS.map((opcao) => {
          const atual = opcao.value === status;
          return (
            <Menu.Item
              key={opcao.value}
              disabled={atual}
              leftSection={
                <span
                  className={classes.dot}
                  style={{ backgroundColor: `var(--app-status-${opcao.value})` }}
                />
              }
              rightSection={atual ? <IconCheck size={14} /> : null}
              onClick={() => onChange(opcao.value)}
            >
              {opcao.label}
            </Menu.Item>
          );
        })}
      </Menu.Dropdown>
    </Menu>
  );
}
