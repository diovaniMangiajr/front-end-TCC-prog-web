import { ReactNode, useMemo, useState } from 'react';
import { Checkbox, Group, Pagination, Select, Table, Text } from '@mantine/core';
import { IconArrowDown, IconArrowsSort, IconArrowUp } from '@tabler/icons-react';
import { EmptyState, ErrorState, LoadingState } from '../StateFeedback';
import classes from './DataTable.module.css';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T) => string | number;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  defaultPageSize?: number;
  minWidth?: number;
  selectable?: boolean;
  selectedKeys?: (string | number)[];
  onSelectionChange?: (keys: (string | number)[]) => void;
  onRowClick?: (row: T) => void;
}

type SortDirection = 'asc' | 'desc';

export function DataTable<T>({
  data,
  columns,
  getRowKey,
  loading = false,
  error = null,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  defaultPageSize = 10,
  minWidth = 640,
  selectable = false,
  selectedKeys = [],
  onSelectionChange,
  onRowClick,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  // Ordenação no cliente com collation pt-BR para respeitar acentuação e maiúsculas/minúsculas.
  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const column = columns.find((col) => col.key === sortKey);
    if (!column?.sortValue) return data;

    const getVal = column.sortValue;
    return [...data].sort((a, b) => {
      const valA = getVal(a);
      const valB = getVal(b);

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLocaleLowerCase('pt-BR');
      const strB = String(valB).toLocaleLowerCase('pt-BR');
      return sortDirection === 'asc'
        ? strA.localeCompare(strB, 'pt-BR')
        : strB.localeCompare(strA, 'pt-BR');
    });
  }, [columns, data, sortDirection, sortKey]);

  // Evita ficar em uma página inexistente quando filtros reduzem a quantidade de registros.
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [pageSize, safePage, sortedData]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
    setPage(1);
  };

  if (loading) {
    return <LoadingState rows={6} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    );
  }

  const pageKeys = paginatedData.map(getRowKey);
  const allPageSelected =
    pageKeys.length > 0 && pageKeys.every((key) => selectedKeys.includes(key));
  const somePageSelected =
    pageKeys.some((key) => selectedKeys.includes(key)) && !allPageSelected;

  const toggleSelectAllOnPage = () => {
    if (!onSelectionChange) return;
    if (allPageSelected) {
      onSelectionChange(selectedKeys.filter((key) => !pageKeys.includes(key)));
    } else {
      const merged = Array.from(new Set([...selectedKeys, ...pageKeys]));
      onSelectionChange(merged);
    }
  };

  const toggleSelectRow = (key: string | number) => {
    if (!onSelectionChange) return;
    if (selectedKeys.includes(key)) {
      onSelectionChange(selectedKeys.filter((item) => item !== key));
    } else {
      onSelectionChange([...selectedKeys, key]);
    }
  };

  const startIndex = (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, sortedData.length);

  return (
    <div className={classes.wrapper}>
      <Table.ScrollContainer minWidth={minWidth}>
        <Table>
          <Table.Thead>
            <Table.Tr>
              {selectable ? (
                <Table.Th w={42}>
                  <Checkbox
                    checked={allPageSelected}
                    indeterminate={somePageSelected}
                    onChange={toggleSelectAllOnPage}
                    aria-label="Selecionar todos os itens desta página"
                  />
                </Table.Th>
              ) : null}

              {columns.map((col) => {
                const isSortable = Boolean(col.sortValue);
                const isSorted = sortKey === col.key;

                return (
                  <Table.Th
                    key={col.key}
                    w={col.width}
                    ta={col.align}
                    className={isSortable ? classes.sortableHeader : undefined}
                    onClick={isSortable ? () => handleSort(col.key) : undefined}
                    tabIndex={isSortable ? 0 : undefined}
                    aria-sort={
                      isSortable
                        ? isSorted
                          ? sortDirection === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none'
                        : undefined
                    }
                    onKeyDown={
                      isSortable
                        ? (event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              handleSort(col.key);
                            }
                          }
                        : undefined
                    }
                  >
                    {isSortable ? (
                      <Group
                        gap={4}
                        wrap="nowrap"
                        justify={
                          col.align === 'right'
                            ? 'flex-end'
                            : col.align === 'center'
                              ? 'center'
                              : 'flex-start'
                        }
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <IconArrowUp size={14} />
                          ) : (
                            <IconArrowDown size={14} />
                          )
                        ) : (
                          <IconArrowsSort size={14} opacity={0.45} />
                        )}
                      </Group>
                    ) : (
                      col.header
                    )}
                  </Table.Th>
                );
              })}
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {paginatedData.map((row) => {
              const rowKey = getRowKey(row);
              const isSelected = selectable && selectedKeys.includes(rowKey);

              return (
                <Table.Tr
                  key={rowKey}
                  className={isSelected ? classes.selectedRow : undefined}
                  style={onRowClick ? { cursor: 'pointer' } : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {selectable ? (
                    <Table.Td onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={isSelected}
                        onChange={() => toggleSelectRow(rowKey)}
                        aria-label={`Selecionar linha ${rowKey}`}
                      />
                    </Table.Td>
                  ) : null}

                  {columns.map((col) => (
                    <Table.Td key={col.key} ta={col.align}>
                      {col.render(row)}
                    </Table.Td>
                  ))}
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      <Group
        component="footer"
        justify="space-between"
        align="center"
        wrap="wrap"
        gap="sm"
        className={classes.footer}
      >
        <Group gap="sm" align="center">
          <Text size="xs" c="dimmed">
            Exibindo {startIndex}–{endIndex} de {sortedData.length} registros
          </Text>
          <Select
            size="xs"
            w={90}
            value={String(pageSize)}
            onChange={(val) => {
              if (val) {
                setPageSize(Number(val));
                setPage(1);
              }
            }}
            data={[
              { value: '10', label: '10 / pág' },
              { value: '20', label: '20 / pág' },
              { value: '50', label: '50 / pág' },
            ]}
            aria-label="Itens por página"
          />
        </Group>

        {totalPages > 1 ? (
          <Pagination total={totalPages} value={safePage} onChange={setPage} size="sm" />
        ) : null}
      </Group>
    </div>
  );
}
