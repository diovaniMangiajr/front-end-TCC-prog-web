import { useMemo } from 'react';
import {
  Box,
  Button,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
  useComputedColorScheme,
} from '@mantine/core';
import {
  IconArrowRight,
  IconBook2,
  IconCheck,
  IconClock,
  IconSend,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { queryKeys } from '../../api/client';
import { obterEstatisticasTccs } from '../../api/tccs';
import { ErrorState } from '../../components/StateFeedback';
import { useLookups } from '../../hooks/useLookups';
import { SEMANTIC_COLORS } from '../../theme/theme';
import {
  IDIOMA_OPTIONS,
  STATUS_OPTIONS,
  StatusTCC,
  TIPO_OPTIONS,
} from '../../types/choices';
import { getErrorMessage } from '../../utils/drfErrors';
import { ChartCard } from './components/ChartCard';
import { KpiCard } from './components/KpiCard';
import { RankingBarChart, RankingItem } from './components/RankingBarChart';

function sortEntriesDesc(record: Record<string, number> | undefined): RankingItem[] {
  if (!record) return [];
  return Object.entries(record)
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'pt-BR'));
}

function sortSemestresChrono(record: Record<string, number> | undefined): RankingItem[] {
  if (!record) return [];
  return Object.entries(record)
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function DashboardPage() {
  const navigate = useNavigate();
  const computedColorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const isDark = computedColorScheme === 'dark';

  const { cursos, professores, departamentos, unidades } = useLookups();

  const statsQuery = useQuery({
    queryKey: queryKeys.estatisticas,
    queryFn: obterEstatisticasTccs,
  });

  const statusLabelToCode = useMemo(
    () => new Map<string, StatusTCC>(STATUS_OPTIONS.map((opt) => [opt.label, opt.value])),
    [],
  );

  const tipoLabelToCode = useMemo(
    () => new Map<string, string>(TIPO_OPTIONS.map((opt) => [opt.label, opt.value])),
    [],
  );

  const idiomaLabelToCode = useMemo(
    () => new Map<string, string>(IDIOMA_OPTIONS.map((opt) => [opt.label, opt.value])),
    [],
  );

  const goToTccs = (paramKey?: string, paramValue?: string | number) => {
    if (paramKey && paramValue !== undefined && paramValue !== '') {
      const qs = new URLSearchParams({ [paramKey]: String(paramValue) });
      navigate(`/tccs?${qs.toString()}`);
    } else {
      navigate('/tccs');
    }
  };

  const primaryColor = isDark ? SEMANTIC_COLORS.primary.dark : SEMANTIC_COLORS.primary.light;
  const statusColors = isDark ? SEMANTIC_COLORS.status.dark : SEMANTIC_COLORS.status.light;
  const gridColor = isDark ? '#27272F' : '#E5E7EB';
  const textColor = isDark ? '#A1A1AA' : '#52525B';
  const surfaceColor = isDark ? '#16161A' : '#FFFFFF';
  const borderColor = isDark ? '#27272F' : '#E5E7EB';

  const stats = statsQuery.data;

  const porSemestreData = useMemo(() => sortSemestresChrono(stats?.por_semestre), [stats]);
  const porStatusData = useMemo(() => {
    if (!stats?.por_status) return [];
    return Object.entries(stats.por_status).map(([name, total]) => {
      const code = statusLabelToCode.get(name);
      return {
        name,
        total,
        code,
        color: code ? statusColors[code] : primaryColor,
      };
    });
  }, [primaryColor, stats, statusColors, statusLabelToCode]);

  const porTipoData = useMemo(() => sortEntriesDesc(stats?.por_tipo), [stats]);
  const porIdiomaData = useMemo(() => sortEntriesDesc(stats?.por_idioma), [stats]);
  const porCursoData = useMemo(() => sortEntriesDesc(stats?.por_curso), [stats]);
  const porOrientadorData = useMemo(
    () => sortEntriesDesc(stats?.por_orientador).slice(0, 10),
    [stats],
  );
  const porCoorientadorData = useMemo(
    () => sortEntriesDesc(stats?.por_coorientador).slice(0, 10),
    [stats],
  );
  const porDepartamentoData = useMemo(() => sortEntriesDesc(stats?.por_departamento), [stats]);
  const porUnidadeData = useMemo(() => sortEntriesDesc(stats?.por_unidade_academica), [stats]);

  if (statsQuery.isLoading) {
    return (
      <Stack gap="lg">
        <Skeleton height={32} width={240} radius="sm" />
        <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="md">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} height={116} radius="md" />
          ))}
        </SimpleGrid>
        <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
          <Skeleton height={300} radius="md" />
          <Skeleton height={300} radius="md" />
        </SimpleGrid>
      </Stack>
    );
  }

  if (statsQuery.isError || !stats) {
    return (
      <ErrorState
        title="Não foi possível carregar o dashboard"
        message={getErrorMessage(statsQuery.error)}
        onRetry={() => {
          void statsQuery.refetch();
        }}
      />
    );
  }

  const totalGeral = stats.total_geral ?? 0;
  const totalAprovados = stats.por_status['Aprovado'] ?? 0;
  const totalEnviados = stats.por_status['Enviado'] ?? 0;
  const totalEmElaboracao = stats.por_status['Em Elaboração'] ?? 0;
  const pctAprovados =
    totalGeral > 0 ? `${((totalAprovados / totalGeral) * 100).toFixed(1)}% do total` : '0% do total';

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <div>
          <Title order={2}>Dashboard de TCCs</Title>
          <Text size="sm" c="dimmed">
            Clique em qualquer indicador ou gráfico para filtrar a listagem de TCCs.
          </Text>
        </div>
        <Button
          variant="light"
          rightSection={<IconArrowRight size={16} />}
          onClick={() => goToTccs()}
        >
          Ver todos os TCCs
        </Button>
      </Group>

      {/* KPIs */}
      <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="md">
        <KpiCard
          label="Total de TCCs"
          value={totalGeral}
          subtitle="Todos os registros"
          icon={<IconBook2 size={18} />}
          accentColor={primaryColor}
          onClick={() => goToTccs()}
        />
        <KpiCard
          label="Aprovados"
          value={totalAprovados}
          subtitle={pctAprovados}
          icon={<IconCheck size={18} />}
          accentColor={statusColors['2']}
          onClick={() => goToTccs('status', '2')}
        />
        <KpiCard
          label="Enviados"
          value={totalEnviados}
          subtitle="Aguardando avaliação"
          icon={<IconSend size={18} />}
          accentColor={statusColors['1']}
          onClick={() => goToTccs('status', '1')}
        />
        <KpiCard
          label="Em Elaboração"
          value={totalEmElaboracao}
          subtitle="Acompanhamento ativo"
          icon={<IconClock size={18} />}
          accentColor={statusColors['0']}
          onClick={() => goToTccs('status', '0')}
        />
      </SimpleGrid>

      {/* Semestre (ordenado cronologicamente) e Status */}
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        <ChartCard
          title="TCCs por Semestre Letivo"
          subtitle="Clique em uma barra para filtrar pelo semestre"
          isEmpty={porSemestreData.length === 0}
        >
          <Box h={260} mt="xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={porSemestreData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" stroke={textColor} fontSize={12} />
                <YAxis allowDecimals={false} stroke={textColor} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: surfaceColor,
                    borderColor,
                    borderRadius: 8,
                    color: textColor,
                  }}
                />
                <Bar
                  dataKey="total"
                  name="TCCs"
                  fill={primaryColor}
                  radius={[4, 4, 0, 0]}
                  style={{ cursor: 'pointer' }}
                  onClick={(entry) => {
                    const payload = entry?.payload as RankingItem | undefined;
                    if (payload?.name) goToTccs('semestre', payload.name);
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </ChartCard>

        <ChartCard
          title="Distribuição por Status"
          subtitle="Clique em uma fatia para filtrar pelo status"
          isEmpty={porStatusData.length === 0}
        >
          <Box h={260} mt="xs">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={porStatusData}
                  dataKey="total"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={3}
                  style={{ cursor: 'pointer' }}
                  onClick={(entry) => {
                    const payload = entry?.payload as { code?: StatusTCC } | undefined;
                    if (payload?.code) goToTccs('status', payload.code);
                  }}
                >
                  {porStatusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: surfaceColor,
                    borderColor,
                    borderRadius: 8,
                    color: textColor,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </Box>
        </ChartCard>
      </SimpleGrid>

      {/* Tipo e Idioma */}
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        <RankingBarChart
          title="TCCs por Tipo"
          subtitle="Clique para filtrar por modalidade"
          data={porTipoData}
          barColor={primaryColor}
          gridColor={gridColor}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
          onItemClick={(item) => {
            const code = tipoLabelToCode.get(item.name);
            if (code) goToTccs('tipo', code);
          }}
        />

        <RankingBarChart
          title="TCCs por Idioma"
          subtitle="Clique para filtrar pelo idioma"
          data={porIdiomaData}
          barColor={statusColors['1']}
          gridColor={gridColor}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
          onItemClick={(item) => {
            const code = idiomaLabelToCode.get(item.name);
            if (code) goToTccs('idioma', code);
          }}
        />
      </SimpleGrid>

      {/* Curso, Departamento e Unidade Acadêmica */}
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        <RankingBarChart
          title="TCCs por Curso"
          subtitle="Clique em um curso para ver seus trabalhos"
          data={porCursoData}
          barColor={primaryColor}
          gridColor={gridColor}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
          onItemClick={(item) => {
            const curso = cursos.find((c) => c.nome === item.name);
            if (curso) goToTccs('curso', curso.id);
          }}
        />

        <RankingBarChart
          title="TCCs por Departamento"
          subtitle="Agrupado pelo departamento do orientador"
          data={porDepartamentoData}
          barColor={primaryColor}
          gridColor={gridColor}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
          onItemClick={(item) => {
            const dep = departamentos.find((d) => d.nome === item.name);
            if (dep) goToTccs('departamento', dep.id);
          }}
        />
      </SimpleGrid>

      {/* Unidade Acadêmica, Orientadores e Coorientadores */}
      <SimpleGrid cols={{ base: 1, lg: 3 }} spacing="lg">
        <RankingBarChart
          title="TCCs por Unidade Acadêmica"
          subtitle="Clique para filtrar pela unidade"
          data={porUnidadeData}
          barColor={primaryColor}
          gridColor={gridColor}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
          onItemClick={(item) => {
            const unidade = unidades.find((u) => u.nome === item.name);
            if (unidade) goToTccs('unidade', unidade.id);
          }}
        />

        <RankingBarChart
          title="Top Orientadores"
          subtitle="Até 10 orientadores com mais TCCs"
          data={porOrientadorData}
          barColor={statusColors['2']}
          gridColor={gridColor}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
          onItemClick={(item) => {
            const prof = professores.find((p) => p.nome === item.name);
            if (prof) goToTccs('orientador', prof.id);
          }}
        />

        <RankingBarChart
          title="Top Coorientadores"
          subtitle="Até 10 coorientadores com mais TCCs"
          data={porCoorientadorData}
          barColor={statusColors['1']}
          gridColor={gridColor}
          textColor={textColor}
          surfaceColor={surfaceColor}
          borderColor={borderColor}
          onItemClick={(item) => {
            const prof = professores.find((p) => p.nome === item.name);
            if (prof) goToTccs('coorientador', prof.id);
          }}
        />
      </SimpleGrid>
    </Stack>
  );
}
