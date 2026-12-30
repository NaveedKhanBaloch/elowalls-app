import { render } from '@testing-library/react-native';

import { Skeleton } from './skeleton';

const reanimated = jest.requireMock('react-native-reanimated');
const motion = jest.spyOn(reanimated, 'useReducedMotion');
const repeat = jest.spyOn(reanimated, 'withRepeat');
beforeEach(() => repeat.mockClear());

it.each([
  ['pulses normally', false, 1],
  ['stays still with reduced motion', true, 0],
])('%s', async (_, reduced, times) => {
  motion.mockReturnValue(reduced);
  await render(<Skeleton style={{ height: 10 }} />);
  expect(repeat).toHaveBeenCalledTimes(times);
});
