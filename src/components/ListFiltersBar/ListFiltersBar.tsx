import { ReactNode } from 'react';
import { Button, Card, Group } from '@mantine/core';
import { IconFilterOff } from '@tabler/icons-react';
import { SearchInput } from '../SearchInput';

interface ListFiltersBarProps {
  ariaLabel: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  searchAriaLabel: string;
  hasAnyFilter: boolean;
  onClear: () => void;
  /** Filtros extras (Selects) exibidos ao lado da busca. */
  children?: ReactNode;
}

/** Barra de busca e filtros das listagens de cadastros, no mesmo visual de `TccFiltersBar`. */
export function ListFiltersBar({
  ariaLabel,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  searchAriaLabel,
  hasAnyFilter,
  onClear,
  children,
}: ListFiltersBarProps) {
  return (
    <Card component="section" role="search" aria-label={ariaLabel} p="md">
      <Group gap="sm" wrap="wrap" align="center">
        <SearchInput
          value={searchValue}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          aria-label={searchAriaLabel}
        />

        {children}

        {hasAnyFilter ? (
          <Button
            variant="subtle"
            color="statusRed"
            leftSection={<IconFilterOff size={16} />}
            onClick={onClear}
          >
            Limpar
          </Button>
        ) : null}
      </Group>
    </Card>
  );
}
