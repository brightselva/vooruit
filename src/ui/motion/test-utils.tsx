import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { motionStore, type MotionPreference } from './motion-preference';
import { LayoutMotion, MotionProvider } from './motion-provider';

/** Renders inside the app's motion providers with a given in-app motion preference. */
export function renderWithMotion(ui: ReactElement, preference: MotionPreference = 'full') {
  motionStore.setState({ preference });
  return render(
    <MotionProvider>
      <LayoutMotion>{ui}</LayoutMotion>
    </MotionProvider>,
  );
}
