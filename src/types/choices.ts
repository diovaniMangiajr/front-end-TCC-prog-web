export type StatusTCC = '0' | '1' | '2' | '3';

export type TipoTCC =
  | 'MONOGRAFIA'
  | 'RELATORIO_ESTAGIO'
  | 'RELATORIO_TECNICO'
  | 'ARTIGO';

export type IdiomaTCC = 'PT' | 'EN';

export type SemestreTCC =
  | '2020/1'
  | '2020/2'
  | '2021/1'
  | '2021/2'
  | '2022/1'
  | '2022/2'
  | '2023/1'
  | '2023/2'
  | '2024/1'
  | '2024/2'
  | '2025/1'
  | '2025/2'
  | '2026/1';

export interface ChoiceOption<T extends string = string> {
  value: T;
  label: string;
}

export const STATUS_OPTIONS: ChoiceOption<StatusTCC>[] = [
  { value: '0', label: 'Em Elaboração' },
  { value: '1', label: 'Enviado' },
  { value: '2', label: 'Aprovado' },
  { value: '3', label: 'Reprovado' },
];

export const TIPO_OPTIONS: ChoiceOption<TipoTCC>[] = [
  { value: 'MONOGRAFIA', label: 'Monografia' },
  { value: 'RELATORIO_ESTAGIO', label: 'Relatório de Estágio' },
  { value: 'RELATORIO_TECNICO', label: 'Relatório Técnico' },
  { value: 'ARTIGO', label: 'Artigo' },
];

export const IDIOMA_OPTIONS: ChoiceOption<IdiomaTCC>[] = [
  { value: 'PT', label: 'Português' },
  { value: 'EN', label: 'Inglês' },
];

export const SEMESTRE_OPTIONS: ChoiceOption<SemestreTCC>[] = [
  { value: '2020/1', label: '2020/1' },
  { value: '2020/2', label: '2020/2' },
  { value: '2021/1', label: '2021/1' },
  { value: '2021/2', label: '2021/2' },
  { value: '2022/1', label: '2022/1' },
  { value: '2022/2', label: '2022/2' },
  { value: '2023/1', label: '2023/1' },
  { value: '2023/2', label: '2023/2' },
  { value: '2024/1', label: '2024/1' },
  { value: '2024/2', label: '2024/2' },
  { value: '2025/1', label: '2025/1' },
  { value: '2025/2', label: '2025/2' },
  { value: '2026/1', label: '2026/1' },
];

export const STATUS_LABELS: Record<StatusTCC, string> = {
  '0': 'Em Elaboração',
  '1': 'Enviado',
  '2': 'Aprovado',
  '3': 'Reprovado',
};

export const TIPO_LABELS: Record<TipoTCC, string> = {
  MONOGRAFIA: 'Monografia',
  RELATORIO_ESTAGIO: 'Relatório de Estágio',
  RELATORIO_TECNICO: 'Relatório Técnico',
  ARTIGO: 'Artigo',
};

export const IDIOMA_LABELS: Record<IdiomaTCC, string> = {
  PT: 'Português',
  EN: 'Inglês',
};
