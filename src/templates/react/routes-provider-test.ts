export function generateRoutesProviderTest(): string {
  return `import { render, screen } from '@testing-library/react';

import { RoutesProvider } from '.';

describe('RoutesProvider', () => {
  it('renders the home page at the root path', async () => {
    render(<RoutesProvider />);

    expect(await screen.findByText('Welcome to your app!')).toBeDefined();
  });
});
`;
}
