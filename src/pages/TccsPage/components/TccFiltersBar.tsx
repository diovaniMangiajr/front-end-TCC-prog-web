import {
  Badge,
  Button,
  Card,
  Collapse,
  Group,
  Select,
  SimpleGrid,
  Stack,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconFilter, IconFilterOff } from '@tabler/icons-react';
import { SearchInput } from '../../../components/SearchInput';
import {
  IDIOMA_OPTIONS,
  SEMESTRE_OPTIONS,
  STATUS_OPTIONS,
  TIPO_OPTIONS,
} from '../../../types/choices';
import {
  Curso,
  Departamento,
  Professor,
  UnidadeAcademica,
} from '../../../types/entities';
import { TccFilterKey, TccFilters } from '../useTccFilters';

interface TccFiltersBarProps {
  filters: TccFilters;
  activeFilterCount: number;
  hasAnyFilter: boolean;
  onChangeFilter: (key: TccFilterKey, value: string | null) => void;
  onClearFilters: () => void;
  cursos: Curso[];
  professores: Professor[];
  departamentos: Departamento[];
  unidades: UnidadeAcademica[];
}

export function TccFiltersBar({
  filters,
  activeFilterCount,
  hasAnyFilter,
  onChangeFilter,
  onClearFilters,
  cursos,
  professores,
  departamentos,
  unidades,
}: TccFiltersBarProps) {
  const [advancedOpened, { toggle: toggleAdvanced }] = useDisclosure(activeFilterCount > 0);

  const cursoOptions = cursos.map((c) => ({
    value: String(c.id),
    label: `${c.codigo} · ${c.nome}`,
  }));

  const professorOptions = professores.map((p) => ({
    value: String(p.id),
    label: p.nome,
  }));

  const departamentoOptions = departamentos.map((d) => ({
    value: String(d.id),
    label: `${d.sigla} · ${d.nome}`,
  }));

  const unidadeOptions = unidades.map((u) => ({
    value: String(u.id),
    label: `${u.sigla} · ${u.nome}`,
  }));

  return (
    <Card component="section" role="search" aria-label="Filtros de busca de TCCs" p="md">
      <Stack gap="sm">
        <Group gap="sm" wrap="wrap" align="center">
          <SearchInput
            value={filters.search}
            onChange={(val) => onChangeFilter('search', val)}
            placeholder="Buscar por título ou resumo do TCC..."
            aria-label="Buscar TCCs por título ou resumo"
          />

          <Select
            placeholder="Status"
            clearable
            value={filters.status || null}
            onChange={(val) => onChangeFilter('status', val)}
            data={STATUS_OPTIONS}
            w={{ base: '100%', sm: 170 }}
            aria-label="Filtrar por status"
          />

          <Select
            placeholder="Semestre"
            clearable
            searchable
            value={filters.semestre || null}
            onChange={(val) => onChangeFilter('semestre', val)}
            data={[...SEMESTRE_OPTIONS].reverse()}
            w={{ base: '100%', sm: 145 }}
            aria-label="Filtrar por semestre"
          />

          <Button
            variant={advancedOpened || activeFilterCount > 0 ? 'light' : 'default'}
            leftSection={<IconFilter size={16} />}
            rightSection={
              activeFilterCount > 0 ? (
                <Badge size="xs" variant="filled" circle>
                  {activeFilterCount}
                </Badge>
              ) : null
            }
            onClick={toggleAdvanced}
            aria-expanded={advancedOpened}
          >
            Filtros
          </Button>

          {hasAnyFilter ? (
            <Button
              variant="subtle"
              color="statusRed"
              leftSection={<IconFilterOff size={16} />}
              onClick={onClearFilters}
            >
              Limpar
            </Button>
          ) : null}
        </Group>

        <Collapse expanded={advancedOpened}>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing="sm" pt="xs">
            <Select
              label="Tipo de trabalho"
              placeholder="Todos os tipos"
              clearable
              value={filters.tipo || null}
              onChange={(val) => onChangeFilter('tipo', val)}
              data={TIPO_OPTIONS}
            />

            <Select
              label="Idioma"
              placeholder="Todos os idiomas"
              clearable
              value={filters.idioma || null}
              onChange={(val) => onChangeFilter('idioma', val)}
              data={IDIOMA_OPTIONS}
            />

            <Select
              label="Curso"
              placeholder="Todos os cursos"
              clearable
              searchable
              value={filters.curso || null}
              onChange={(val) => onChangeFilter('curso', val)}
              data={cursoOptions}
            />

            <Select
              label="Orientador"
              placeholder="Todos os orientadores"
              clearable
              searchable
              value={filters.orientador || null}
              onChange={(val) => onChangeFilter('orientador', val)}
              data={professorOptions}
            />

            <Select
              label="Coorientador"
              placeholder="Todos os coorientadores"
              clearable
              searchable
              value={filters.coorientador || null}
              onChange={(val) => onChangeFilter('coorientador', val)}
              data={professorOptions}
            />

            <Select
              label="Departamento"
              placeholder="Todos os departamentos"
              clearable
              searchable
              value={filters.departamento || null}
              onChange={(val) => onChangeFilter('departamento', val)}
              data={departamentoOptions}
            />

            <Select
              label="Unidade Acadêmica"
              placeholder="Todas as unidades"
              clearable
              searchable
              value={filters.unidade || null}
              onChange={(val) => onChangeFilter('unidade', val)}
              data={unidadeOptions}
            />
          </SimpleGrid>
        </Collapse>
      </Stack>
    </Card>
  );
}
