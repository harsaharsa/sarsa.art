import React from 'react';
import { poems } from '../poems/poems';

interface PoemProps {
  slug?: string;
  textColor?: string;
  isSingleColumn?: boolean;
}

const renderLine = (line: string) => {
  if (line === '<br>' || line === '<br/>') {
    return <br />;
  }
  return <>{line}</>;
};

export const Poem: React.FC<PoemProps> = ({ slug, textColor = 'black', isSingleColumn }) => {
  const poem = poems.find((entry) => entry.slug === slug);

  if (!poem) {
    return (
      <article className="poem p-16" data-poem-slug={slug}>
        <p className="font-poetry text-poetry-base" style={{ color: textColor }}>
          Poem not found: {slug}
        </p>
      </article>
    );
  }

  return (
    <article className={`poem ${isSingleColumn ? 'p-14' : 'p-16'}`} data-poem-slug={slug}>
      <h2
        className={`mb-4 font-poetry ${isSingleColumn ? 'text-poetry-title-sm' : 'text-poetry-title'}`}
        style={{ color: textColor }}
      >
        {poem.title}
      </h2>
      {poem.poem.map((stanza, stanzaIndex) => (
        <div key={stanzaIndex} className="mb-8">
          {stanza.map((line, lineIndex) => (
            <p
              key={lineIndex}
              className="font-poetry text-poetry-base mb-1"
              style={{ color: textColor }}
            >
              {renderLine(line)}
            </p>
          ))}
        </div>
      ))}
    </article>
  );
};
