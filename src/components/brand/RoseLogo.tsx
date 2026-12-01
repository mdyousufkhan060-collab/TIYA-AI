/**
 * 🔒 LOCKED (Dec 1, owner): the ROSE website logo — the line-art rose.
 * It takes the text colour around it: white on dark backgrounds, black on light ones
 * (the admin light look turns .text-white dark, so the rose turns black there too).
 * Used in every website header/footer. The ROSE girl picture (chat, OPEN ROSE, app icon) is NOT this.
 * Change only when the owner asks.
 */
import React from 'react';

const MARK = '/brand/rose-mark.png?v=1';

export const RoseLogo: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <span
    role="img"
    aria-label="ROSE"
    className={`inline-block shrink-0 ${className}`}
    style={{
      width: size,
      height: size,
      backgroundColor: 'currentColor',
      WebkitMaskImage: `url(${MARK})`,
      maskImage: `url(${MARK})`,
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
    }}
  />
);

export default RoseLogo;
