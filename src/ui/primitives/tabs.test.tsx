import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithMotion } from '@/ui/motion/test-utils';
import { Tabs, TabsList, TabsTrigger } from './tabs';

describe('Tabs with sliding highlighter (M-02)', () => {
  it('renders one highlighter, inside the active tab, and moves it on selection', async () => {
    renderWithMotion(
      <Tabs defaultValue="M1">
        <TabsList>
          <TabsTrigger value="M1">M1</TabsTrigger>
          <TabsTrigger value="H1">H1</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    const highlighters = () => document.querySelectorAll('[role=tab] > span[aria-hidden]');
    expect(highlighters()).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'M1' })).toContainElement(highlighters()[0] as HTMLElement);

    await userEvent.click(screen.getByRole('tab', { name: 'H1' }));
    expect(highlighters()).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'H1' })).toContainElement(highlighters()[0] as HTMLElement);
  });
});
