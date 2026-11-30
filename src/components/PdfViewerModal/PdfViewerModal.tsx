import { useEffect, useMemo } from 'react';
import { Button, Group, Modal, Skeleton, Stack } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconDownload, IconExternalLink } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../api/client';
import { baixarArquivoTcc } from '../../api/tccs';
import { nomeArquivoDaUrl, salvarBlob } from '../../utils/arquivos';
import { getErrorMessage } from '../../utils/drfErrors';
import { ErrorState } from '../StateFeedback';
import classes from './PdfViewerModal.module.css';

interface PdfViewerModalProps {
  opened: boolean;
  onClose: () => void;
  /** URL absoluta do PDF retornada pela API (campo `arquivo`). */
  url: string | null;
  titulo: string;
}

/**
 * Visualizador de PDF em modal. O arquivo é baixado como Blob porque o backend envia
 * X-Frame-Options: DENY, o que impede embutir a URL original em um iframe.
 */
export function PdfViewerModal({ opened, onClose, url, titulo }: PdfViewerModalProps) {
  const telaPequena = useMediaQuery('(max-width: 48em)');

  const arquivoQuery = useQuery({
    queryKey: queryKeys.arquivoTcc(url ?? ''),
    queryFn: () => baixarArquivoTcc(url as string),
    enabled: opened && Boolean(url),
    staleTime: Infinity,
    gcTime: 60_000,
  });

  const blob = arquivoQuery.data;
  const urlLocal = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);

  useEffect(
    () => () => {
      if (urlLocal) URL.revokeObjectURL(urlLocal);
    },
    [urlLocal],
  );

  const nomeArquivo = url ? nomeArquivoDaUrl(url, 'tcc.pdf') : 'tcc.pdf';

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={titulo}
      size="80rem"
      fullScreen={telaPequena}
      centered
      radius="md"
    >
      <Stack gap="md">
        {arquivoQuery.isError ? (
          <ErrorState
            title="Não foi possível carregar o PDF"
            message={getErrorMessage(arquivoQuery.error)}
            onRetry={() => {
              void arquivoQuery.refetch();
            }}
          />
        ) : urlLocal ? (
          <iframe src={urlLocal} title={`PDF de ${titulo}`} className={classes.frame} />
        ) : (
          <Skeleton className={classes.frame} aria-label="Carregando PDF" />
        )}

        <Group justify="flex-end" gap="sm">
          {url ? (
            <Button
              component="a"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              variant="default"
              leftSection={<IconExternalLink size={16} />}
            >
              Abrir em nova aba
            </Button>
          ) : null}
          <Button
            leftSection={<IconDownload size={16} />}
            disabled={!blob}
            onClick={() => {
              if (blob) salvarBlob(blob, nomeArquivo);
            }}
          >
            Baixar PDF
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
