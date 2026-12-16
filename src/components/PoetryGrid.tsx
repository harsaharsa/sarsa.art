import React from 'react';
import { Row } from './Row';
import { ColumnProps } from './Column';
import { useWindowSize } from '../hooks/useWindowSize';
import { Logo } from './Logo';
import { BREAKPOINT_2COL, BREAKPOINT_4COL, COL_WIDTH } from '../constants/layout';

export interface PoetryGridStructure {
  rows: { 
    columns: ColumnProps[],
  }[];
}

interface PoetryGridProps {
  structure: PoetryGridStructure;
  isCompactLayout: boolean;
}

function rowKey(columns: ColumnProps[], index: number): string {
  const parts = columns.map((column) => column.poem ?? column.asset ?? column.slug ?? column.type);
  return `row-${index}-${parts.join('-')}`;
}

export const PoetryGrid: React.FC<PoetryGridProps> = ({ structure, isCompactLayout }) => {
  const { width } = useWindowSize();

  const getColumnCount = () => {
    if (width >= BREAKPOINT_4COL) return 4;
    if (width >= BREAKPOINT_2COL) return 2;
    return 1;
  };

  const columnCount = getColumnCount();

  const processStructure = (): PoetryGridStructure => {
    const filteredRows = structure.rows.map(row => {
      let columns = row.columns;

      if (columnCount < 4) {
        columns = columns.filter(column => !column.hideFirst);
      }

      return { ...row, columns };
    });

    const adjustedRows: PoetryGridStructure['rows'] = [];

    filteredRows.forEach(row => {
      const { columns } = row;

      if (columnCount === 4) {
        adjustedRows.push(row);
      } else if (columnCount === 2) {
        let newColumns = [];
        
        const filteredColumns = columns.filter(col => !col.hideFirst);

        const fractionOneColumns = filteredColumns.filter(col => col.fraction === 1);

        if (filteredColumns.length === 2 && fractionOneColumns.length === 2) {
          newColumns = filteredColumns;
        } else if (filteredColumns.length === 1) {
          newColumns = filteredColumns;
        } else {
          for (let i = 0; i < filteredColumns.length; i += 2) {
            const col1 = filteredColumns[i];
            const col2 = filteredColumns[i + 1];

            const adjustedCol1 = {
              ...col1,
              fraction: col1.fraction === 1 ? 1 : 2,
              type: col1.type,
            };

            const adjustedCol2 = col2
              ? {
                  ...col2,
                  fraction: col2.fraction === 1 ? 1 : 2,
                  type: col2.type,
                }
              : {
                  fraction: 1,
                  type: 'empty' as const,
                };

            adjustedRows.push({
              columns: [adjustedCol1, adjustedCol2] as ColumnProps[],
            });
          }
          return;
        }

        adjustedRows.push({ ...row, columns: newColumns });
      } else {
        columns.forEach(col => {
          adjustedRows.push({
            columns: [
              {
                ...col,
                fraction: 1,
              },
            ],
          });
        });
      }
    });

    return { rows: adjustedRows };
  };

  const processedStructure = processStructure();

  return (
    <div style={{ marginTop: '48px' }}>
      {isCompactLayout && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: 400,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        >
          <Logo height={400} isInline={true} />
        </div>
      )}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            columnCount === 1
              ? '1fr'
              : `repeat(${columnCount}, ${COL_WIDTH}px)`,
          justifyContent:
            columnCount === 1 ? 'stretch' : 'end',
          width: '100%',
          overflowX: 'hidden',
          position: 'relative',
          maxWidth: '100%',
          gap: columnCount === 1 ? '60px' : '0px',
        }}
      >
        {processedStructure.rows.map((row, index) => (
          <Row 
            key={rowKey(row.columns, index)} 
            columns={row.columns} 
            isCompactLayout={isCompactLayout} 
            isSingleColumn={columnCount === 1} 
          />
        ))}
      </div>
    </div>
  );
};
