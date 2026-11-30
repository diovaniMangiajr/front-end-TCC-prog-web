import { useEffect } from 'react';
import { TextInput } from '@mantine/core';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { EntityFormModal } from '../../../components/EntityFormModal';
import {
  montarPayloadUnidade,
  unidadeSchema,
  UnidadeFormValues,
  valoresIniciaisUnidade,
} from '../../../schemas/unidadeSchema';
import { UnidadeAcademica, UnidadeAcademicaPayload } from '../../../types/entities';
import { tratarErroFormulario } from '../../../utils/errosFormulario';

interface UnidadeFormModalProps {
  opened: boolean;
  onClose: () => void;
  unidade: UnidadeAcademica | null;
  onSalvar: (payload: UnidadeAcademicaPayload) => Promise<unknown>;
}

export function UnidadeFormModal({ opened, onClose, unidade, onSalvar }: UnidadeFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UnidadeFormValues>({
    resolver: zodResolver(unidadeSchema),
    defaultValues: valoresIniciaisUnidade(unidade),
  });

  useEffect(() => {
    if (opened) reset(valoresIniciaisUnidade(unidade));
  }, [opened, reset, unidade]);

  const enviar = handleSubmit(async (valores) => {
    try {
      await onSalvar(montarPayloadUnidade(valores));
      onClose();
    } catch (error) {
      tratarErroFormulario(error, setError, ['nome', 'sigla']);
    }
  });

  return (
    <EntityFormModal
      opened={opened}
      onClose={onClose}
      title={unidade ? 'Editar unidade acadêmica' : 'Nova unidade acadêmica'}
      onSubmit={(event) => {
        void enviar(event);
      }}
      submitting={isSubmitting}
    >
      <TextInput
        label="Nome"
        placeholder="Ex.: Instituto de Ciências Exatas e Tecnológicas"
        withAsterisk
        data-autofocus
        error={errors.nome?.message}
        {...register('nome')}
      />
      <TextInput
        label="Sigla"
        placeholder="Ex.: ICET"
        withAsterisk
        maxLength={10}
        error={errors.sigla?.message}
        {...register('sigla')}
      />
    </EntityFormModal>
  );
}
