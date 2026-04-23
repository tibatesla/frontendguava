import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import CheckoutPage from './CheckoutPage';

// 1. Simulamos (mock) la función scrollTo para que jsdom no arroje errores
window.scrollTo = vi.fn();

test('renders checkout details passed from the previous page', () => {
  const mockBookingState = {
    room: { 
      id: '123', 
      title: 'Luxury Ocean Suite', 
      price: 15000,
      // 2. Agregamos una galería falsa para arreglar la advertencia de la imagen vacía
      gallery: [{ url: 'https://via.placeholder.com/150' }] 
    },
    checkIn: '2026-05-01',
    checkOut: '2026-05-05',
    guests: 2,
    fullName: 'Emmanuel Keith',
    email: 'test@example.com',
    phone: '0712345678',
    nights: 4
  };

  render(
    <MemoryRouter initialEntries={[{ pathname: '/checkout', state: mockBookingState }]}>
      <CheckoutPage />
    </MemoryRouter>
  );
  
  const nameDisplay = screen.getByText('Emmanuel Keith');
  expect(nameDisplay).toBeDefined();

  const roomDisplay = screen.getByText('Luxury Ocean Suite');
  expect(roomDisplay).toBeDefined();
});