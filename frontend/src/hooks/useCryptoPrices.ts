import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

export interface PriceData {
    symbol: string;
    price: number;
    hourlyAvg: number;
    timestamp: string; // ISO string
}

export interface ChartPoint {
    time: string;
    price: number;
}

export type ConnectionStatus = 'CONNECTING' | 'CONNECTED' | 'DISCONNECTED';

const MAX_HISTORY = 50;

export const useCryptoPrices = () => {
    const [status, setStatus] = useState<ConnectionStatus>('CONNECTING');
    const [prices, setPrices] = useState<Record<string, PriceData>>({});
    const [history, setHistory] = useState<Record<string, ChartPoint[]>>({});

    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        // Connect to backend
        // Assuming backend is on localhost:3000 based on docker-compose
        const socket = io('http://localhost:3000', {
            transports: ['websocket'],
            reconnectionAttempts: 5,
        });

        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('Socket connected');
            setStatus('CONNECTED');
        });

        socket.on('disconnect', () => {
            console.log('Socket disconnected');
            setStatus('DISCONNECTED');
        });

        socket.on('connect_error', (err) => {
            console.error('Connection error:', err);
            setStatus('DISCONNECTED');
        });

        socket.on('price-update', (data: PriceData) => {
            const { symbol, price, timestamp } = data;

            setPrices((prev) => ({
                ...prev,
                [symbol]: data,
            }));

            setHistory((prev) => {
                const currentHistory = prev[symbol] || [];
                const newPoint = {
                    time: new Date(timestamp).toLocaleTimeString(),
                    price
                };

                const newHistory = [...currentHistory, newPoint];
                const finalHistory = newHistory.length > MAX_HISTORY
                    ? newHistory.slice(newHistory.length - MAX_HISTORY)
                    : newHistory;

                return {
                    ...prev,
                    [symbol]: finalHistory
                };
            });
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const refreshSymbol = (symbol: string) => {
        if (socketRef.current?.connected) {
            console.log('Requesting update for:', symbol);
            socketRef.current.emit('request-update', symbol);
        } else {
            console.warn('Socket not connected, cannot refresh');
        }
    };

    return { status, prices, history, refreshSymbol };
};
