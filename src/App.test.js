import React from 'react';
import { render } from '@testing-library/react';
import App from './App';

test('renders learn react Product', () => {
  const { getByText } = render(<App />);
  const ProductElement = getByText(/learn react/i);
  expect(ProductElement).toBeInTheDocument();
});
