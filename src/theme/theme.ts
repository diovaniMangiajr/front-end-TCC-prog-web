import {
  createTheme,
  CSSVariablesResolver,
  MantineColorsTuple,
  rem,
} from '@mantine/core';
import { StatusTCC } from '../types/choices';

const brandIndigo: MantineColorsTuple = [
  '#EEF2FF',
  '#E0E7FF',
  '#C7D2FE',
  '#A5B4FC',
  '#818CF8',
  '#6366F1',
  '#4F46E5',
  '#4338CA',
  '#3730A3',
  '#312E81',
];

const darkGraphite: MantineColorsTuple = [
  '#F4F4F6',
  '#D4D4DC',
  '#A1A1AA',
  '#71717A',
  '#3F3F46',
  '#27272A',
  '#16161A',
  '#0C0C0F',
  '#08080A',
  '#040406',
];

const statusNeutral: MantineColorsTuple = [
  '#FAFAFA',
  '#F4F4F5',
  '#E4E4E7',
  '#D4D4D8',
  '#A1A1AA',
  '#71717A',
  '#52525B',
  '#3F3F46',
  '#27272A',
  '#18181B',
];

const statusBlue: MantineColorsTuple = [
  '#F0F9FF',
  '#E0F2FE',
  '#BAE6FD',
  '#7DD3FC',
  '#38BDF8',
  '#0EA5E9',
  '#0284C7',
  '#0369A1',
  '#075985',
  '#0C4A6E',
];

const statusGreen: MantineColorsTuple = [
  '#ECFDF5',
  '#D1FAE5',
  '#A7F3D0',
  '#6EE7B7',
  '#34D399',
  '#10B981',
  '#059669',
  '#047857',
  '#065F46',
  '#064E3B',
];

const statusRed: MantineColorsTuple = [
  '#FFF1F2',
  '#FFE4E6',
  '#FECDD3',
  '#FDA4AF',
  '#FB7185',
  '#F43F5E',
  '#E11D48',
  '#BE123C',
  '#9F1239',
  '#881337',
];

interface ChartPalette {
  grid: string;
  text: string;
  surface: string;
  border: string;
}

export const SEMANTIC_COLORS: {
  primary: { light: string; dark: string };
  status: { light: Record<StatusTCC, string>; dark: Record<StatusTCC, string> };
  chart: { light: ChartPalette; dark: ChartPalette };
} = {
  primary: {
    light: '#4338CA',
    dark: '#6366F1',
  },
  status: {
    light: {
      '0': '#52525B', // Em Elaboração
      '1': '#0284C7', // Enviado
      '2': '#059669', // Aprovado
      '3': '#E11D48', // Reprovado
    },
    dark: {
      '0': '#A1A1AA',
      '1': '#56CCF2',
      '2': '#4ADE80',
      '3': '#FB7185',
    },
  },
  chart: {
    light: {
      grid: '#E5E7EB',
      text: '#52525B',
      surface: '#FFFFFF',
      border: '#E5E7EB',
    },
    dark: {
      grid: '#27272F',
      text: '#A1A1AA',
      surface: '#16161A',
      border: '#27272F',
    },
  },
};

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: { light: 7, dark: 5 },
  fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFamilyMonospace:
    "'DM Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  headings: {
    fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontWeight: '600',
    sizes: {
      h1: { fontSize: rem(26), lineHeight: '1.25' },
      h2: { fontSize: rem(20), lineHeight: '1.3' },
      h3: { fontSize: rem(16), lineHeight: '1.35' },
      h4: { fontSize: rem(14), lineHeight: '1.4' },
    },
  },
  defaultRadius: 'md',
  colors: {
    brand: brandIndigo,
    dark: darkGraphite,
    statusNeutral,
    statusBlue,
    statusGreen,
    statusRed,
  },
  components: {
    Button: {
      defaultProps: { radius: 'md' },
      styles: {
        root: {
          fontWeight: 500,
          transition: 'background-color 150ms ease, border-color 150ms ease, transform 100ms ease',
        },
      },
    },
    Card: {
      defaultProps: { radius: 'md', withBorder: true },
    },
    Paper: {
      defaultProps: { radius: 'md' },
    },
    TextInput: {
      defaultProps: { radius: 'md' },
    },
    Select: {
      defaultProps: { radius: 'md' },
    },
    MultiSelect: {
      defaultProps: { radius: 'md' },
    },
    Textarea: {
      defaultProps: { radius: 'md' },
    },
    Badge: {
      defaultProps: { radius: 'sm' },
    },
    Table: {
      defaultProps: {
        highlightOnHover: true,
        verticalSpacing: 'sm',
        horizontalSpacing: 'md',
      },
    },
  },
});

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-body': '#F9FAFB',
    '--mantine-color-text': '#111827',
    '--mantine-color-dimmed': '#52525B',
    '--mantine-color-default-border': '#E5E7EB',
    '--app-surface': '#FFFFFF',
    '--app-surface-hover': '#F3F4F6',
    '--app-border': '#E5E7EB',
    '--app-text-primary': '#111827',
    '--app-text-secondary': '#52525B',
    '--app-brand-accent': '#4338CA',
    '--app-status-0': '#52525B',
    '--app-status-1': '#0284C7',
    '--app-status-2': '#059669',
    '--app-status-3': '#E11D48',
  },
  dark: {
    '--mantine-color-body': '#0C0C0F',
    '--mantine-color-text': '#F4F4F6',
    '--mantine-color-dimmed': '#A1A1AA',
    '--mantine-color-default-border': '#27272F',
    '--app-surface': '#16161A',
    '--app-surface-hover': '#202026',
    '--app-border': '#27272F',
    '--app-text-primary': '#F4F4F6',
    '--app-text-secondary': '#A1A1AA',
    '--app-brand-accent': '#6366F1',
    '--app-status-0': '#A1A1AA',
    '--app-status-1': '#56CCF2',
    '--app-status-2': '#4ADE80',
    '--app-status-3': '#FB7185',
  },
});
