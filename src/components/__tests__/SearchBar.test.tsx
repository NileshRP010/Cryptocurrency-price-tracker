import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SearchBar } from '../SearchBar';

describe('SearchBar', () => {
  it('renders with placeholder text', () => {
    render(<SearchBar value="" onChange={() => {}} />);
    expect(screen.getByPlaceholderText(/search cryptocurrencies/i)).toBeInTheDocument();
  });

  it('displays the current value', () => {
    render(<SearchBar value="bitcoin" onChange={() => {}} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('bitcoin');
  });

  it('calls onChange when typing', () => {
    const handleChange = vi.fn();
    render(<SearchBar value="" onChange={handleChange} />);

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'ethereum' } });

    expect(handleChange).toHaveBeenCalledWith('ethereum');
  });

  it('uses custom placeholder when provided', () => {
    render(
      <SearchBar value="" onChange={() => {}} placeholder="Custom placeholder" />
    );
    expect(screen.getByPlaceholderText('Custom placeholder')).toBeInTheDocument();
  });
});
