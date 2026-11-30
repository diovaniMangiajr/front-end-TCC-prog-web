import { useMemo } from 'react';
import {
  Anchor,
  Button,
  Card,
  FileInput,
  Group,
  Progress,
  Select,
  SimpleGrid,
  Stack,
  TagsInput,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { IconDeviceFloppy, IconFileTypePdf } from '@tabler/icons-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useLookups } from '../../../hooks/useLookups';
import {
  montarFormDataTcc,
  TAMANHO_MAXIMO_PDF_MB,
  tccSchema,
  TccFormValues,
  valoresIniciaisTcc,
} from '../../../schemas/tccSchema';
import { IDIOMA_OPTIONS, SEMESTRE_OPTIONS, TIPO_OPTIONS } from '../../../types/choices';
import { TCC } from '../../../types/entities';
import { tratarErroFormulario } from '../../../utils/errosFormulario';

interface TccFormProps {
  tcc: TCC | null;
  onSalvar: (formData: FormData) => Promise<unknown>;
  onCancelar: () => void;
  /** Percentual do upload em andamento (null quando não há envio). */
  progressoUpload: number | null;
}

type CampoTcc = keyof TccFormValues;

const CAMPOS_TCC: CampoTcc[] = [
  'titulo',
  'resumo',
  'palavras_chave',
  'tipo',
  'idioma',
  'semestre_letivo_defesa',
  'aluno',
  'orientador',
  'coorientador',
  'presidente',
  'primeiro_membro',
  'segundo_membro',
  'arquivo',
];

// Campos cruzados pelas regras de negócio: ao alterar um, os demais são revalidados juntos.
const CAMPOS_ORIENTACAO: CampoTcc[] = ['orientador', 'coorientador'];
const CAMPOS_BANCA: CampoTcc[] = ['presidente', 'primeiro_membro', 'segundo_membro'];

/** Formulário de cadastro/edição de TCC. Renderize com `key` do TCC para reiniciar os valores. */
export function TccForm({ tcc, onSalvar, onCancelar, progressoUpload }: TccFormProps) {
  const { alunos, professores } = useLookups();

  const {
    register,
    control,
    handleSubmit,
    setError,
    getValues,
    setValue,
    trigger,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<TccFormValues>({
    resolver: zodResolver(tccSchema),
    defaultValues: valoresIniciaisTcc(tcc),
  });

  const arquivoSelecionado = useWatch({ control, name: 'arquivo' });

  const alunoOptions = useMemo(
    () => alunos.map((a) => ({ value: String(a.id), label: `${a.nome} · ${a.matricula}` })),
    [alunos],
  );
  const professorOptions = useMemo(
    () => professores.map((p) => ({ value: String(p.id), label: p.nome })),
    [professores],
  );

  const revalidarSeEnviado = (campos: CampoTcc[]) => {
    if (isSubmitted) void trigger(campos);
  };

  const enviar = handleSubmit(async (valores) => {
    try {
      await onSalvar(montarFormDataTcc(valores, tcc));
    } catch (error) {
      tratarErroFormulario(error, setError, CAMPOS_TCC, 'Erro ao salvar TCC');
    }
  });

  const selectDeProfessor = (
    nome: CampoTcc,
    label: string,
    opcoes: { obrigatorio?: boolean; descricao?: string; grupo: CampoTcc[] },
  ) => (
    <Controller
      control={control}
      name={nome}
      render={({ field }) => (
        <Select
          label={label}
          description={opcoes.descricao}
          placeholder={opcoes.obrigatorio === false ? 'Sem coorientador' : 'Selecione o professor'}
          withAsterisk={opcoes.obrigatorio !== false}
          clearable={opcoes.obrigatorio === false}
          searchable
          nothingFoundMessage="Nenhum professor encontrado"
          data={professorOptions}
          value={(field.value as string) || null}
          onChange={(valor) => {
            field.onChange(valor ?? '');
            // Por convenção (e nos dados de exemplo), o orientador preside a banca.
            if (nome === 'orientador' && valor && !getValues('presidente')) {
              setValue('presidente', valor);
            }
            revalidarSeEnviado(opcoes.grupo);
          }}
          onBlur={field.onBlur}
          ref={field.ref}
          name={field.name}
          error={errors[nome]?.message}
        />
      )}
    />
  );

  return (
    <form
      onSubmit={(event) => {
        void enviar(event);
      }}
      noValidate
    >
      <Stack gap="md">
        <Card component="section" p="lg" aria-labelledby="tcc-secao-dados">
          <Stack gap="md">
            <Title order={3} id="tcc-secao-dados">
              Dados do trabalho
            </Title>
            <TextInput
              label="Título"
              placeholder="Ex.: Plataforma de apoio ao ensino de programação"
              withAsterisk
              maxLength={255}
              error={errors.titulo?.message}
              {...register('titulo')}
            />
            <Textarea
              label="Resumo"
              placeholder="Descreva brevemente o objetivo, a metodologia e os resultados do trabalho."
              withAsterisk
              autosize
              minRows={4}
              maxRows={12}
              error={errors.resumo?.message}
              {...register('resumo')}
            />
            <Controller
              control={control}
              name="palavras_chave"
              render={({ field }) => (
                <TagsInput
                  label="Palavras-chave"
                  description="Pressione Enter ou vírgula para adicionar cada palavra-chave."
                  placeholder="Ex.: educação, software"
                  withAsterisk
                  clearable
                  splitChars={[',', ';']}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  name={field.name}
                  error={errors.palavras_chave?.message}
                />
              )}
            />
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
              <Controller
                control={control}
                name="tipo"
                render={({ field }) => (
                  <Select
                    label="Tipo de trabalho"
                    placeholder="Selecione o tipo"
                    withAsterisk
                    data={TIPO_OPTIONS}
                    value={field.value || null}
                    onChange={(valor) => field.onChange(valor ?? '')}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    name={field.name}
                    error={errors.tipo?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="idioma"
                render={({ field }) => (
                  <Select
                    label="Idioma"
                    placeholder="Selecione o idioma"
                    withAsterisk
                    data={IDIOMA_OPTIONS}
                    value={field.value || null}
                    onChange={(valor) => field.onChange(valor ?? '')}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    name={field.name}
                    error={errors.idioma?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="semestre_letivo_defesa"
                render={({ field }) => (
                  <Select
                    label="Semestre de defesa"
                    placeholder="Não definido"
                    clearable
                    searchable
                    data={[...SEMESTRE_OPTIONS].reverse()}
                    value={field.value || null}
                    onChange={(valor) => field.onChange(valor ?? '')}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    name={field.name}
                    error={errors.semestre_letivo_defesa?.message}
                  />
                )}
              />
            </SimpleGrid>
          </Stack>
        </Card>

        <Card component="section" p="lg" aria-labelledby="tcc-secao-orientacao">
          <Stack gap="md">
            <Title order={3} id="tcc-secao-orientacao">
              Aluno e orientação
            </Title>
            <Controller
              control={control}
              name="aluno"
              render={({ field }) => (
                <Select
                  label="Aluno"
                  placeholder="Busque pelo nome ou matrícula"
                  withAsterisk
                  searchable
                  nothingFoundMessage="Nenhum aluno encontrado"
                  data={alunoOptions}
                  value={field.value || null}
                  onChange={(valor) => field.onChange(valor ?? '')}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  name={field.name}
                  error={errors.aluno?.message}
                />
              )}
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              {selectDeProfessor('orientador', 'Orientador', { grupo: CAMPOS_ORIENTACAO })}
              {selectDeProfessor('coorientador', 'Coorientador', {
                obrigatorio: false,
                grupo: CAMPOS_ORIENTACAO,
              })}
            </SimpleGrid>
          </Stack>
        </Card>

        <Card component="section" p="lg" aria-labelledby="tcc-secao-banca">
          <Stack gap="md">
            <div>
              <Title order={3} id="tcc-secao-banca">
                Banca examinadora
              </Title>
              <Text size="xs" c="dimmed">
                Os três membros devem ser professores distintos.
              </Text>
            </div>
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
              {selectDeProfessor('presidente', 'Presidente', {
                descricao: 'Normalmente o orientador.',
                grupo: CAMPOS_BANCA,
              })}
              {selectDeProfessor('primeiro_membro', '1º membro', { grupo: CAMPOS_BANCA })}
              {selectDeProfessor('segundo_membro', '2º membro', { grupo: CAMPOS_BANCA })}
            </SimpleGrid>
          </Stack>
        </Card>

        <Card component="section" p="lg" aria-labelledby="tcc-secao-arquivo">
          <Stack gap="md">
            <Title order={3} id="tcc-secao-arquivo">
              Arquivo do trabalho
            </Title>
            {tcc?.arquivo ? (
              <Text size="sm" c="dimmed">
                Este TCC já possui um{' '}
                <Anchor href={tcc.arquivo} target="_blank" rel="noopener noreferrer">
                  arquivo PDF
                </Anchor>
                . Selecionar um novo arquivo substitui o atual.
              </Text>
            ) : null}
            <Controller
              control={control}
              name="arquivo"
              render={({ field }) => (
                <FileInput
                  label="PDF do TCC"
                  description={`Somente arquivos PDF, com até ${TAMANHO_MAXIMO_PDF_MB} MB.`}
                  placeholder="Selecione o arquivo"
                  accept="application/pdf"
                  clearable
                  leftSection={<IconFileTypePdf size={16} />}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  name={field.name}
                  error={errors.arquivo?.message}
                />
              )}
            />
            {arquivoSelecionado && progressoUpload !== null ? (
              <Stack gap={4} role="status" aria-live="polite">
                <Group justify="space-between">
                  <Text size="xs" c="dimmed">
                    {progressoUpload < 100 ? 'Enviando arquivo...' : 'Processando no servidor...'}
                  </Text>
                  <Text size="xs" className="mono">
                    {progressoUpload}%
                  </Text>
                </Group>
                <Progress
                  value={progressoUpload}
                  size="sm"
                  striped
                  animated={progressoUpload < 100}
                  aria-label="Progresso do envio do arquivo"
                />
              </Stack>
            ) : null}
          </Stack>
        </Card>

        <Group justify="flex-end" gap="sm">
          <Button variant="default" onClick={onCancelar} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting} leftSection={<IconDeviceFloppy size={16} />}>
            {tcc ? 'Salvar alterações' : 'Cadastrar TCC'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
