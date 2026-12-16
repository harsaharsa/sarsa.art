import React from 'react';
import { Column, ColumnProps } from './Column';

interface RowProps {
  columns: ColumnProps[];
  isCompactLayout: boolean;
  isSingleColumn?: boolean;
}

function columnKey(column: ColumnProps, index: number): string {
  return column.poem ?? column.asset ?? column.slug ?? `empty-${index}`;
}

export const Row: React.FC<RowProps> = ({ columns, isCompactLayout, isSingleColumn }) => {
  const adjustedColumns = columns.map((column) => ({
    ...column,
    fraction: isCompactLayout ? Math.min(column.fraction, 2) : column.fraction,
  }));

  return (
    <div
      className="row"
      style={{
        display: 'contents',
        maxWidth: '100%',
      }}
    >
      {adjustedColumns.map((column, index) => (
        <Column key={columnKey(column, index)} {...column} isSingleColumn={isSingleColumn} />
      ))}
    </div>
  );
};
