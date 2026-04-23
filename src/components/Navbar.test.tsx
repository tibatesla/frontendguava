import { render, screen } from '@testing-library/react';
import Navbar from './Navbar';
import { BrowserRouter } from 'react-router-dom'; 

test('renders the Navbar correctly', () => {
  render(
    <BrowserRouter>
      <Navbar />
    </BrowserRouter>
  );
  
  const linkElement = screen.getByText(/Accommodation/i);
  expect(linkElement).toBeDefined();
});

test('displays the Check Availability button', () => {
  render(
    <BrowserRouter>
      <Navbar />
    </BrowserRouter>
  );
  
  const button = screen.getByText(/Check Availability/i);
  expect(button).toBeDefined();
});