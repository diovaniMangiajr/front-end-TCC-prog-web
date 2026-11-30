import { useEffect } from 'react';
import { Select, TextInput } from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { EntityFormModal } from '../../../components/EntityFormModal';
import {
  alunoSchema,
  AlunoFormValues,
  montarPayloadAluno,
  valoresIniciaisAluno,
} from '../../../schemas/alunoSchema';
import { Aluno, AlunoPayload, Curso } from '../../../types/entities';
import { tratarErroFormulario } from '../../../utils/errosFormulario';

interface AlunoFormModalProps {
  opened: boolean;
  onClose: () => void;
  aluno: Aluno | null;
  cursos: Curso[];
  onSalvar: (payload: AlunoPayload) => Promise<unknown>;
}

export function AlunoFormModal({ opened, onClose, aluno, cursos, onSalvar }: AlunoFormModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AlunoFormValues>({
    resolver: zodResolver(alunoSchema),
    defaultValues: valoresIniciaisAluno(aluno),
  });

  useEffect(() => {
    if (opened) reset(valoresIniciaisAluno(aluno));
  }, [aluno, opened, reset]);

  const cursoOptions = cursos.map((c) => ({
    value: String(c.id),
    label: `${c.codigo} · ${c.nome}`,
  }));

  const enviar = handleSubmit(async (valores) => {
    try {
      await onSalvar(montarPayloadAluno(valores));
      onClose();
    } catch (error) {
      tratarErroFormulario(error, setError, ['nome', 'matricula', 'curso']);
    }
  });

  return (
    <EntityFormModal
      opened={opened}
      onClose={onClose}
      title={aluno ? 'Editar aluno' : 'Novo aluno'}
      onSubmit={(event) => {
        void enviar(event);
      }}
      submitting={isSubmitting}
    >
      <TextInput
        label="Nome"
        placeholder="Ex.: Maria da Silva"
        withAsterisk
        data-autofocus
        error={errors.nome?.message}
        {...register('nome')}
      />
      <TextInput
        label="Matrícula"
        placeholder="Ex.: 202110001"
        withAsterisk
        maxLength={50}
        error={errors.matricula?.message}
        {...register('matricula')}
      />
      <Controller
        control={control}
        name="curso"
        render={({ field }) => (
          <Select
            label="Curso"
            placeholder="Selecione o curso"
            withAsterisk
            searchable
            nothingFoundMessage="Nenhum curso encontrado"
            data={cursoOptions}
            value={field.value || null}
            onChange={(valor) => field.onChange(valor ?? '')}
            onBlur={field.onBlur}
            ref={field.ref}
            name={field.name}
            error={errors.curso?.message}
          />
        )}
      />
    </EntityFormModal>
  );
}
