import { setupServer } from 'msw/node';
import { handlers } from '../api/mocks';

/** Network of the unit tests: every request goes to the fake BFF; an unexpected request fails the test. */
export const server = setupServer(...handlers);
