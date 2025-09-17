import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import Starships from './Starships';

// Mock del fetch
const mockStarships = {
  results: [
    {
      name: 'Millennium Falcon',
      model: 'YT-1300f',
      manufacturer: 'Corellian Engineering Corporation',
      starship_class: 'Light freighter',
      max_atmosphering_speed: '1050',
      crew: '4',
      passengers: '6',
      cargo_capacity: '100000',
      hyperdrive_rating: '0.5',
    },
  ],
};

beforeEach(() => {
  // @ts-ignore
  global.fetch = jest.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve(mockStarships),
    })
  );
});

afterEach(() => {
  jest.resetAllMocks();
});

test('Muestra loading inicialmente', () => {
  render(<Starships />);
  const spinner = screen.getByRole('status');
  expect(spinner).toBeInTheDocument();
});

test('Muestra la tarjeta después del fetch', async () => {
  render(<Starships />);
  const shipName = await screen.findByText(/Millennium Falcon/i);
  expect(shipName).toBeInTheDocument();
});

test('Muestra error y permite reintento', async () => {
  // @ts-ignore
  global.fetch = jest.fn(() => Promise.reject('API error'));
  
  render(<Starships />);
  
  const errorMessage = await screen.findByText(/Error al cargar los datos/i);
  expect(errorMessage).toBeInTheDocument();
  
  const button = screen.getByText(/Reintentar/i);
  expect(button).toBeInTheDocument();

  // Simula reintento exitoso
  // @ts-ignore
  global.fetch = jest.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve(mockStarships),
    })
  );
  
  fireEvent.click(button);
  const shipName = await screen.findByText(/Millennium Falcon/i);
  expect(shipName).toBeInTheDocument();
});
