import { render, screen } from '@testing-library/react';
import App from '../src/App';
import { useCryptoPrices } from '../src/hooks/useCryptoPrices';
import { vi, Mock } from 'vitest';

// Mock the hook
vi.mock('../src/hooks/useCryptoPrices');

describe('App', () => {
    it('renders Disconnected state correctly', () => {
        (useCryptoPrices as unknown as Mock).mockReturnValue({
            status: 'DISCONNECTED',
            prices: {},
            history: {},
        });

        render(<App />);

        const statusElement = screen.getAllByText(/DISCONNECTED/i)[0];
        expect(statusElement).toBeInTheDocument();
        expect(statusElement).toHaveClass('text-red-500');
    });
});
