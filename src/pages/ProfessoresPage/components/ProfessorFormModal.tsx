import { useEffect } from 'react';
import { Select, TextInput } from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { EntityFormModal } from '../../../components/EntityFormModal';
import {
  montarPayloadProfessor,
  professorSchema,
  ProfessorFormValues,
  valoresIniciaisProfessor,
} from '../../../schemas/professorSchema';
import { Departamento, Professor, ProfessorPayload } from '../../../types/entities';
import { tratarErroFormulario } from '../../../utils/errosFormulario';

interface ProfessorFormModalProps {
  opened: boolean;
  onClose: () => void;
  professor: Professor | null;
  departamentos: Departamento[];
  onSalvar: (payload: ProfessorPayload) => Promise<unknown>;
}

export function ProfessorFormModal({
  opened,
  onClose,
  professor,
  departamentos,
  onSalvar,
}: ProfessorFormModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfessorFormValues>({
    resolver: zodResolver(professorSchema),
    defaultValues: valoresIniciaisProfessor(professor),
  });

  useEffect(() => {
    if (opened) reset(valoresIniciaisProfessor(professor));
  }, [opened, professor, reset]);

  const departamentoOptions = departamentos.map((d) => ({
    value: String(d.id),
    label: `${d.sigla} · ${d.nome}`,
  }));

  const enviar = handleSubmit(async (valores) => {
    try {
      await onSalvar(montarPayloadProfessor(valores));
      onClose();
    } catch (error) {
      tratarErroFormulario(error, setError, ['nome', 'departamento']);
    }
  });

  return (
    <EntityFormModal
      opened={opened}
      onClose={onClose}
      title={professor ? 'Editar professor' : 'Novo professor'}
      onSubmit={(event) => {
        void enviar(event);
      }}
      submitting={isSubmitting}
    >
      <TextInput
        label="Nome"
        placeholder="Ex.: Prof. Dr. João Souza"
        withAsterisk
        data-autofocus
        error={errors.nome?.message}
        {...register('nome')}
      />
      <Controller
        control={control}
        name="departamento"
        render={({ field }) => (
          <Select
            label="Departamento"
            placeholder="Selecione o departamento"
            withAsterisk
            searchable
            nothingFoundMessage="Nenhum departamento encontrado"
            data={departamentoOptions}
            value={field.value || null}
            onChange={(valor) => field.onChange(valor ?? '')}
            onBlur={field.onBlur}
            ref={field.ref}
            name={field.name}
            error={errors.departamento?.message}
          />
        )}
      />
    </EntityFormModal>
  );
}
