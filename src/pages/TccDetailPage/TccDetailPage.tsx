import {
  Badge,
  Button,
  Card,
  Grid,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconArrowLeft,
  IconDownload,
  IconEye,
  IconFileOff,
  IconPencil,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { queryKeys } from '../../api/client';
import { obterTcc } from '../../api/tccs';
import { CodePill } from '../../components/CodePill';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PdfViewerModal } from '../../components/PdfViewerModal';
import { ErrorState } from '../../components/StateFeedback';
import { StatusMenu } from '../../components/StatusMenu';
import { useBaixarPdf } from '../../hooks/useBaixarPdf';
import { useLookups } from '../../hooks/useLookups';
import { useTccMutations } from '../../hooks/useTccMutations';
import { separarPalavrasChave } from '../../schemas/tccSchema';
import { IDIOMA_LABELS, TIPO_LABELS } from '../../types/choices';
import { getErrorMessage, parseDrfError } from '../../utils/drfErrors';
import { CampoDetalhe } from './components/CampoDetalhe';
import { HistoricoStatusCard } from './components/HistoricoStatusCard';
import { ProfessorResumo } from './components/ProfessorResumo';

export function TccDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tccId = Number(id);
  const idValido = Number.isInteger(tccId) && tccId > 0;

  const [pdfAberto, { open: abrirPdf, close: fecharPdf }] = useDisclosure(false);
  const [confirmAberto, { open: abrirConfirm, close: fecharConfirm }] = useDisclosure(false);

  const tccQuery = useQuery({
    queryKey: queryKeys.tcc(tccId),
    queryFn: () => obterTcc(tccId),
    enabled: idValido,
  });
  const { alunosById, getCursoByAlunoId, isLoading: lookupsLoading } = useLookups();
  const { excluir, confirmarAlteracaoStatus, alterarStatus } = useTccMutations();
  const baixarPdf = useBaixarPdf();

  const voltar = () => navigate('/tccs');
  const tcc = tccQuery.data;
  const naoEncontrado =
    !idValido || (tccQuery.isError && parseDrfError(tccQuery.error).status === 404);

  let conteudo;
  if (naoEncontrado) {
    conteudo = (
      <ErrorState
        title="TCC não encontrado"
        message="O trabalho solicitado não existe ou foi excluído."
      />
    );
  } else if (tccQuery.isLoading || lookupsLoading) {
    conteudo = (
      <Grid gap="md" role="status" aria-busy="true" aria-label="Carregando TCC">
        <Grid.Col span={{ base: 12, lg: 8 }}>
          <Stack gap="md">
            <Skeleton height={260} radius="md" />
            <Skeleton height={150} radius="md" />
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Stack gap="md">
            <Skeleton height={130} radius="md" />
            <Skeleton height={180} radius="md" />
            <Skeleton height={120} radius="md" />
          </Stack>
        </Grid.Col>
      </Grid>
    );
  } else if (tccQuery.isError || !tcc) {
    conteudo = (
      <ErrorState
        message={getErrorMessage(tccQuery.error)}
        onRetry={() => {
          void tccQuery.refetch();
        }}
      />
    );
  } else {
    const aluno = alunosById.get(tcc.aluno);
    const curso = getCursoByAlunoId(tcc.aluno);
    const palavrasChave = separarPalavrasChave(tcc.palavras_chave);

    conteudo = (
      <Grid gap="md">
        <Grid.Col span={{ base: 12, lg: 8 }}>
          <Stack gap="md">
            <Card component="section" p="lg" aria-labelledby="tcc-detalhe-resumo">
              <Stack gap="md">
                <Title order={3} id="tcc-detalhe-resumo">
                  Resumo
                </Title>
                <Text size="sm" style={{ whiteSpace: 'pre-line' }}>
                  {tcc.resumo}
                </Text>
                <CampoDetalhe rotulo="Palavras-chave">
                  <Group gap={6}>
                    {palavrasChave.length > 0 ? (
                      palavrasChave.map((palavra) => (
                        <Badge key={palavra} variant="light" tt="none" fw={500}>
                          {palavra}
                        </Badge>
                      ))
                    ) : (
                      <Text size="sm" c="dimmed">
                        —
                      </Text>
                    )}
                  </Group>
                </CampoDetalhe>
              </Stack>
            </Card>

            <Card component="section" p="lg" aria-labelledby="tcc-detalhe-banca">
              <Stack gap="md">
                <Title order={3} id="tcc-detalhe-banca">
                  Banca examinadora
                </Title>
                <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                  <CampoDetalhe rotulo="Presidente">
                    <ProfessorResumo professorId={tcc.presidente} />
                  </CampoDetalhe>
                  <CampoDetalhe rotulo="1º membro">
                    <ProfessorResumo professorId={tcc.primeiro_membro} />
                  </CampoDetalhe>
                  <CampoDetalhe rotulo="2º membro">
                    <ProfessorResumo professorId={tcc.segundo_membro} />
                  </CampoDetalhe>
                </SimpleGrid>
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Stack gap="md">
            <Card component="section" p="lg" aria-labelledby="tcc-detalhe-aluno">
              <Stack gap="md">
                <Title order={3} id="tcc-detalhe-aluno">
                  Aluno
                </Title>
                <div>
                  <Text size="sm" fw={500}>
                    {aluno?.nome ?? `#${tcc.aluno}`}
                  </Text>
                  {aluno ? (
                    <Text size="xs" c="dimmed" className="mono">
                      {aluno.matricula}
                    </Text>
                  ) : null}
                </div>
                <CampoDetalhe rotulo="Curso">
                  {curso ? (
                    <Group gap={6} wrap="nowrap">
                      <CodePill>{curso.codigo}</CodePill>
                      <Text size="sm">{curso.nome}</Text>
                    </Group>
                  ) : (
                    <Text size="sm" c="dimmed">
                      —
                    </Text>
                  )}
                </CampoDetalhe>
              </Stack>
            </Card>

            <Card component="section" p="lg" aria-labelledby="tcc-detalhe-orientacao">
              <Stack gap="md">
                <Title order={3} id="tcc-detalhe-orientacao">
                  Orientação
                </Title>
                <CampoDetalhe rotulo="Orientador">
                  <ProfessorResumo professorId={tcc.orientador} />
                </CampoDetalhe>
                <CampoDetalhe rotulo="Coorientador">
                  <ProfessorResumo professorId={tcc.coorientador} vazio="Sem coorientador" />
                </CampoDetalhe>
              </Stack>
            </Card>

            <Card component="section" p="lg" aria-labelledby="tcc-detalhe-arquivo">
              <Stack gap="md">
                <Title order={3} id="tcc-detalhe-arquivo">
                  Arquivo
                </Title>
                {tcc.arquivo ? (
                  <Group gap="xs" wrap="wrap">
                    <Button variant="light" leftSection={<IconEye size={16} />} onClick={abrirPdf}>
                      Visualizar PDF
                    </Button>
                    <Button
                      variant="default"
                      leftSection={<IconDownload size={16} />}
                      loading={baixarPdf.isPending}
                      onClick={() => {
                        if (tcc.arquivo) baixarPdf.mutate(tcc.arquivo);
                      }}
                    >
                      Baixar
                    </Button>
                  </Group>
                ) : (
                  <Stack gap="xs" align="flex-start">
                    <Group gap={6} c="dimmed">
                      <IconFileOff size={16} />
                      <Text size="sm" c="dimmed">
                        Nenhum PDF enviado.
                      </Text>
                    </Group>
                    <Button
                      size="xs"
                      variant="light"
                      leftSection={<IconUpload size={14} />}
                      onClick={() => navigate(`/tccs/${tcc.id}/editar`)}
                    >
                      Enviar PDF
                    </Button>
                  </Stack>
                )}
              </Stack>
            </Card>

            <HistoricoStatusCard tccId={tcc.id} />
          </Stack>
        </Grid.Col>
      </Grid>
    );
  }

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-tcc-detalhe">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div style={{ minWidth: 0, flex: '1 1 420px' }}>
          <Button
            variant="subtle"
            size="xs"
            leftSection={<IconArrowLeft size={14} />}
            onClick={voltar}
            mb={4}
          >
            Voltar para TCCs
          </Button>
          <Title order={2} id="titulo-tcc-detalhe">
            {tcc?.titulo ?? 'Detalhes do TCC'}
          </Title>
          {tcc ? (
            <Text size="sm" c="dimmed">
              {tcc.tipo_display || TIPO_LABELS[tcc.tipo]} ·{' '}
              {tcc.idioma_display || IDIOMA_LABELS[tcc.idioma]} · Defesa:{' '}
              <span className="mono">{tcc.semestre_letivo_defesa || 'não definida'}</span>
            </Text>
          ) : null}
        </div>

        {tcc ? (
          <Group gap="xs" wrap="wrap">
            <StatusMenu
              status={tcc.status}
              label={tcc.status_display}
              onChange={(novoStatus) => confirmarAlteracaoStatus(tcc, novoStatus)}
              disabled={alterarStatus.isPending}
            />
            <Button
              variant="default"
              size="sm"
              leftSection={<IconPencil size={16} />}
              onClick={() => navigate(`/tccs/${tcc.id}/editar`)}
            >
              Editar
            </Button>
            <Button
              variant="light"
              color="statusRed"
              size="sm"
              leftSection={<IconTrash size={16} />}
              onClick={abrirConfirm}
            >
              Excluir
            </Button>
          </Group>
        ) : null}
      </Group>

      {conteudo}

      {tcc ? (
        <>
          <PdfViewerModal
            opened={pdfAberto}
            onClose={fecharPdf}
            url={tcc.arquivo}
            titulo={tcc.titulo}
          />
          <ConfirmDialog
            opened={confirmAberto}
            onClose={fecharConfirm}
            onConfirm={() =>
              excluir.mutate(tcc.id, {
                onSuccess: () => {
                  fecharConfirm();
                  voltar();
                },
              })
            }
            title="Excluir TCC"
            message={`Deseja realmente excluir o TCC "${tcc.titulo}"? Esta ação não pode ser desfeita.`}
            confirmLabel="Excluir TCC"
            loading={excluir.isPending}
          />
        </>
      ) : null}
    </Stack>
  );
}
