import { ReactNode } from 'react';
import classes from './CodePill.module.css';

interface CodePillProps {
  children: ReactNode;
}

/** Destaque monoespaçado para códigos e siglas (ex.: código do curso). */
export function CodePill({ children }: CodePillProps) {
  return <span className={classes.pill}>{children}</span>;
}
