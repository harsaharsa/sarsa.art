import React, { useState, useEffect, useRef } from 'react';
import { useWindowSize } from '../hooks/useWindowSize';
import { poetryGridStructure } from '../poetryGridStructure';
import { ColumnProps } from './Column';
import { poems } from '../poems/poems';
import { Link } from 'react-router-dom';
import { BREAKPOINT_2COL } from '../constants/layout';

interface FloatingMenuProps {
  onPoemSelect: (slug: string) => void;
  activeSlug: string | null;
}

export const FloatingMenu: React.FC<FloatingMenuProps> = ({ onPoemSelect, activeSlug }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { width } = useWindowSize();
  const isSingleColumn = width < BREAKPOINT_2COL;

  const orderedPoemSlugs = poetryGridStructure.rows
    .flatMap(row => row.columns)
    .filter((column): column is ColumnProps & { poem: string } => column.type === 'poem' && !!column.poem)
    .map(column => column.poem);

  const orderedPoems = orderedPoemSlugs
    .map(slug => poems.find(poem => poem.slug === slug))
    .filter((poem): poem is NonNullable<typeof poem> => poem !== undefined);

  const menuRef = useRef<HTMLDivElement>(null);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isSingleColumn) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [isOpen, isSingleColumn]);

  return (
    <div ref={menuRef} className="fixed top-0 left-0 z-50 w-full">
      <div 
        className="absolute top-0 left-0 w-full h-12"
        style={{
          backgroundColor: 'white',
          pointerEvents: 'none'
        }}
      />
      
      <div className="relative pt-3 flex gap-4">
        <div className="w-full flex justify-between px-4">
          <button
            onClick={toggleMenu}
            aria-expanded={isOpen}
            aria-controls="poem-menu"
            className="font-poetry text-poetry-base text-black"
          >
            POEMS
          </button>
          <a href="https://www.sarsa.art/" className="font-poetry text-poetry-base text-black">
            HARRI SARSA
          </a>
          <Link
            to="/contact"
            className="font-poetry text-poetry-base text-black"
          >
            CONTACT
          </Link>
        </div>
        {isOpen && (
          <ul
            id="poem-menu"
            role="menu"
            className={`bg-white absolute p-4 overflow-y-auto ${
              isSingleColumn ? 'left-0 right-0' : 'min-w-[200px]'
            }`}
            style={{ top: '48px', maxHeight: 'calc(100vh - 48px)' }}
          >
            {orderedPoems.map((poem) => (
              <li
                key={poem.slug}
                role="menuitem"
                tabIndex={0}
                onClick={() => {
                  onPoemSelect(poem.slug);
                  setIsOpen(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPoemSelect(poem.slug);
                    setIsOpen(false);
                  }
                }}
                className={`p-2 cursor-pointer transition-colors duration-200 hover:bg-gray-100 font-poetry text-poetry-base text-black ${
                  activeSlug === poem.slug ? 'font-bold' : ''
                }`}
              >
                {poem.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
