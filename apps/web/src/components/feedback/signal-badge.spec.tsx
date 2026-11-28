import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SignalBadge } from './signal-badge';

describe('SignalBadge', () => {
  it('renders TRADE, WAIT, and NO TRADE labels cleanly', () => {
    const { rerender } = render(<SignalBadge decision="TRADE" direction="BULLISH" />);
    expect(screen.getByText('TRADE')).toBeInTheDocument();

    rerender(<SignalBadge decision="WAIT" />);
    expect(screen.getByText('WAIT')).toBeInTheDocument();

    rerender(<SignalBadge decision="NO_TRADE" />);
    expect(screen.getByText('NO TRADE')).toBeInTheDocument();
  });
});
