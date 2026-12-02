import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./lib/pocketbase', () => ({
  pb: {
    authStore: {
      isValid: false,
      model: null,
      onChange: () => () => {},
      clear: jest.fn(),
    },
    collection: jest.fn(),
  },
}));

test('shows the sign-in form to a signed-out visitor', async () => {
  render(<App />);

  expect(await screen.findByRole('heading', { name: /attendance system/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  expect(screen.getByPlaceholderText('name@school.edu')).toBeInTheDocument();
});
