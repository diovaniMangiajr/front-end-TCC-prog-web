import { useEffect } from 'react';
import { SimpleGrid, TextInput } from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { EntityFormModal } from '../../../components/EntityFormModal';
import {
  cursoSchema,
  CursoFormValues,
  montarPayloadCurso,
  valoresIniciaisCurso,
} from '../../../schemas/cursoSchema';
import { Curso, CursoPayload } from '../../../types/entities';
import { tratarErroFormulario } from '../../../utils/errosFormulario';

interface CursoFormModalProps {
  opened: boolean;
  onClose: () => void;
  curso: Curso | null;
  onSalvar: (payload: CursoPayload) => Promise<unknown>;
}

export function CursoFormModal({ opened, onClose, curso, onSalvar }: CursoFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CursoFormValues>({
    resolver: zodResolver(cursoSchema),
    defaultValues: valoresIniciaisCurso(curso),
  });

  useEffect(() => {
    if (opened) reset(valoresIniciaisCurso(curso));
  }, [curso, opened, reset]);

  const enviar = handleSubmit(async (valores) => {
    try {
      await onSalvar(montarPayloadCurso(valores));
      onClose();
    } catch (error) {
      tratarErroFormulario(error, setError, ['nome', 'sigla', 'codigo']);
    }
  });

  return (
    <EntityFormModal
      opened={opened}
      onClose={onClose}
      title={curso ? 'Editar curso' : 'Novo curso'}
      onSubmit={(event) => {
        void enviar(event);
      }}
      submitting={isSubmitting}
    >
      <TextInput
        label="Nome"
        placeholder="Ex.: Sistemas de Informação"
        withAsterisk
        data-autofocus
        error={errors.nome?.message}
        {...register('nome')}
      />
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <TextInput
          label="Sigla"
          placeholder="Ex.: SI"
          withAsterisk
          maxLength={10}
          error={errors.sigla?.message}
          {...register('sigla')}
        />
        <TextInput
          label="Código"
          placeholder="Ex.: G014"
          withAsterisk
          maxLength={50}
          error={errors.codigo?.message}
          {...register('codigo')}
        />
      </SimpleGrid>
    </EntityFormModal>
  );
}
