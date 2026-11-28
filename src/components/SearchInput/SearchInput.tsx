import { useEffect, useRef, useState } from 'react';
import { ActionIcon, TextInput, TextInputProps } from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';
import classes from './SearchInput.module.css';

interface SearchInputProps extends Omit<TextInputProps, 'value' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  debounceMs?: number;
}

export function SearchInput({
  value,
  onChange,
  debounceMs = 300,
  placeholder = 'Buscar...',
  className,
  ...rest
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const timerRef = useRef<number | null>(null);

  if (value !== prevValue) {
    setPrevValue(value);
    setLocalValue(value);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleChange = (nextValue: string) => {
    setLocalValue(nextValue);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      onChange(nextValue);
    }, debounceMs);
  };

  const handleClear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setLocalValue('');
    onChange('');
  };

  return (
    <TextInput
      placeholder={placeholder}
      leftSection={<IconSearch size={16} />}
      rightSection={
        localValue ? (
          <ActionIcon
            size="sm"
            variant="subtle"
            onClick={handleClear}
            aria-label="Limpar busca"
          >
            <IconX size={14} />
          </ActionIcon>
        ) : null
      }
      value={localValue}
      onChange={(event) => handleChange(event.currentTarget.value)}
      className={className ? `${classes.input} ${className}` : classes.input}
      {...rest}
    />
  );
}
