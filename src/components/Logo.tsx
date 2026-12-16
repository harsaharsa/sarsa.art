import React from 'react';
import Lottie from 'lottie-react';
import animationData from '../animations/logo_outlined.json';
import { BREAKPOINT_2COL } from '../constants/layout';

interface AnimationProps {
  width?: number;
  height?: number;
  className?: string;
  isInline?: boolean;
}

export const Logo = React.forwardRef<HTMLDivElement, AnimationProps>(
  ({ height = 400, className = '', isInline = false }, ref) => {
    return (
      <div
        className={`${className} ${isInline ? 'mx-auto' : 'fixed-logo'}`}
        ref={ref}
        style={{
          marginTop: '48px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          pointerEvents: isInline ? 'none' : 'auto',
          width: '100%',
          maxWidth: `${BREAKPOINT_2COL}px`,
          ...(isInline ? {} : { top: 0, right: `${BREAKPOINT_2COL}px` }),
        }}
      >
        <Lottie
          animationData={animationData}
          loop
          autoplay
          style={{ height, width: '100%' }}
        />
      </div>
    );
  }
);
