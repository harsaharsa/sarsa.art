import React from 'react';

// Reserve the photo's space before lazy loading so a link to a poem stays put.
const heights: Record<string, number> = { cowboy: 1266, muscles: 1247, wistful: 1138 };

interface ImageProps {
  asset?: string;
  placeholder?: string;
  slug?: string;
}

export const Image: React.FC<ImageProps> = ({ asset, placeholder, slug }) => (
  <div className="image" data-poem-slug={slug}>
    {placeholder && (
      <div
        className="placeholder"
        style={{
          width: '100%',
          height: `${placeholder}px`,
          backgroundColor: '#e0e0e0',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: '#666',
          fontSize: '1rem',
        }}
      >
        {`${placeholder}px`}
      </div>
    )}
    {asset && (
      <picture>
        <source srcSet={`/images/${asset}.webp`} type="image/webp" />
        <img
          src={`/images/${asset}.jpg`}
          alt={asset.replace(/-/g, ' ')}
          loading="lazy"
          width={840}
          height={heights[asset] ?? 1260}
          style={{
            width: '100%',
            height: 'auto',
            maxWidth: '100%',
            display: 'block'
          }}
        />
      </picture>
    )}
  </div>
);
