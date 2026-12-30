import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';

import { createQueryClient } from '@/api/query-client';
import { configBody, ORIGIN } from '@/test/fixtures';
import { server } from '@/test/server';

import { ConnectionCard } from './connection-card';

jest.mock('@/config', () => ({
  config: {
    appEnv: 'preview',
    apiOrigin: 'https://api.test',
    isProduction: false,
    sentryDsn: undefined,
  },
}));

const URL_CONFIG = `${ORIGIN}/api/v1/config`;

const client = createQueryClient();
// Otherwise its 15-minute freshness timer keeps Jest running.
afterEach(() => {
  client.clear();
  client.unmount();
});

async function show() {
  client.setDefaultOptions({ queries: { retry: false } });
  await render(
    <QueryClientProvider client={client}>
      <ConnectionCard />
    </QueryClientProvider>,
  );
}

it('shows the live answer', async () => {
  server.use(
    http.get(URL_CONFIG, () =>
      HttpResponse.json({ data: { ...configBody.data, minimumVersion: 42 } }),
    ),
  );
  await show();
  expect(await screen.findByText('Connected')).toBeOnTheScreen();
  expect(screen.getByText('42')).toBeOnTheScreen();
  expect(screen.getByText('api.test')).toBeOnTheScreen();
});

it('explains a failure and recovers with the button', async () => {
  server.use(http.get(URL_CONFIG, () => HttpResponse.error()));
  await show();
  expect(await screen.findByText('Not connected')).toBeOnTheScreen();
  expect(screen.getByText('Could not reach https://api.test.')).toBeOnTheScreen();

  server.use(http.get(URL_CONFIG, () => HttpResponse.json(configBody)));
  await fireEvent.press(screen.getByRole('button', { name: 'Check again' }));
  expect(await screen.findByText('Connected')).toBeOnTheScreen();
});
