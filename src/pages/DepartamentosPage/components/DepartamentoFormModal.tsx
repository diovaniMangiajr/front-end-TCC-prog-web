import { useEffect } from 'react';
import { Select, TextInput } from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { EntityFormModal } from '../../../components/EntityFormModal';
import {
  departamentoSchema,
  DepartamentoFormValues,
  montarPayloadDepartamento,
  valoresIniciaisDepartamento,
} from '../../../schemas/departamentoSchema';
import { Departamento, DepartamentoPayload, UnidadeAcademica } from '../../../types/entities';
import { tratarErroFormulario } from '../../../utils/errosFormulario';

interface DepartamentoFormModalProps {
  opened: boolean;
  onClose: () => void;
  departamento: Departamento | null;
  unidades: UnidadeAcademica[];
  onSalvar: (payload: DepartamentoPayload) => Promise<unknown>;
}

export function DepartamentoFormModal({
  opened,
  onClose,
  departamento,
  unidades,
  onSalvar,
}: DepartamentoFormModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DepartamentoFormValues>({
    resolver: zodResolver(departamentoSchema),
    defaultValues: valoresIniciaisDepartamento(departamento),
  });

  useEffect(() => {
    if (opened) reset(valoresIniciaisDepartamento(departamento));
  }, [departamento, opened, reset]);

  const unidadeOptions = unidades.map((u) => ({
    value: String(u.id),
    label: `${u.sigla} · ${u.nome}`,
  }));

  const enviar = handleSubmit(async (valores) => {
    try {
      await onSalvar(montarPayloadDepartamento(valores));
      onClose();
    } catch (error) {
      tratarErroFormulario(error, setError, ['nome', 'sigla', 'unidade_academica']);
    }
  });

  return (
    <EntityFormModal
      opened={opened}
      onClose={onClose}
      title={departamento ? 'Editar departamento' : 'Novo departamento'}
      onSubmit={(event) => {
        void enviar(event);
      }}
      submitting={isSubmitting}
    >
      <TextInput
        label="Nome"
        placeholder="Ex.: Ciência da Computação"
        withAsterisk
        data-autofocus
        error={errors.nome?.message}
        {...register('nome')}
      />
      <TextInput
        label="Sigla"
        placeholder="Ex.: DCC"
        withAsterisk
        maxLength={10}
        error={errors.sigla?.message}
        {...register('sigla')}
      />
      <Controller
        control={control}
        name="unidade_academica"
        render={({ field }) => (
          <Select
            label="Unidade acadêmica"
            placeholder="Selecione a unidade"
            withAsterisk
            searchable
            nothingFoundMessage="Nenhuma unidade encontrada"
            data={unidadeOptions}
            value={field.value || null}
            onChange={(valor) => field.onChange(valor ?? '')}
            onBlur={field.onBlur}
            ref={field.ref}
            name={field.name}
            error={errors.unidade_academica?.message}
          />
        )}
      />
    </EntityFormModal>
  );
}
