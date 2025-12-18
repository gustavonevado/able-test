import React from 'react';
import { LineChart, Line, YAxis, ResponsiveContainer, XAxis, Tooltip } from 'recharts';
import { Wifi, WifiOff, Loader2, RefreshCcw } from 'lucide-react';
import type { PriceData, ChartPoint, ConnectionStatus } from '../hooks/useCryptoPrices';

interface CryptoCardProps {
    symbol: string;
    data?: PriceData;
    history?: ChartPoint[];
    status: ConnectionStatus;
    onRefresh: () => void;
}

export const CryptoCard: React.FC<CryptoCardProps> = ({ symbol, data, history = [], status, onRefresh }) => {
    const price = data?.price;
    const hourlyAvg = data?.hourlyAvg;
    const timestamp = data?.timestamp;

    // Format currency
    const formatPrice = (val?: number) =>
        val ? `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '---.--';

    // Format time
    const formatTime = (iso?: string) =>
        iso ? new Date(iso).toLocaleString() : '--/--/-- --:--:--';

    const renderStatusIcon = () => {
        switch (status) {
            case 'CONNECTED': return <Wifi className="h-4 w-4 text-emerald-500" />;
            case 'DISCONNECTED': return <WifiOff className="h-4 w-4 text-red-500" />;
            case 'CONNECTING': return <Loader2 className="h-4 w-4 text-yellow-500 animate-spin" />;
            default: return <WifiOff className="h-4 w-4 text-slate-500" />;
        }
    };

    const statusColor = {
        'CONNECTED': 'text-emerald-500',
        'DISCONNECTED': 'text-red-500',
        'CONNECTING': 'text-yellow-500',
    }[status] || 'text-slate-500';

    return (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 shadow-xl backdrop-blur-sm flex flex-col h-full relative overflow-hidden">
            {/* Status Indicator */}
            <div className={`absolute top-4 right-4 flex items-center gap-2`}>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onRefresh();
                    }}
                    className="p-1.5 rounded-full bg-slate-700/50 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                    title="Force Refresh"
                >
                    <RefreshCcw className="h-3 w-3" />
                </button>
                <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-900/50 border border-slate-700/50 backdrop-blur-md`}>
                    {renderStatusIcon()}
                    <span className={`text-[10px] font-bold tracking-wider ${statusColor}`}>
                        {status}
                    </span>
                </div>
            </div>

            <div className="flex justify-between items-start mb-4 mt-2">
                <div>
                    <h3 className="text-slate-400 text-sm font-semibold">{symbol}</h3>
                    <div className="text-4xl font-mono font-bold text-white mt-1">
                        {formatPrice(price)}
                    </div>
                </div>
                <div className="text-right mt-8">
                    <div className="text-xs text-slate-500">Hourly Avg</div>
                    <div className="text-emerald-400 font-mono text-sm mb-2">
                        {formatPrice(hourlyAvg)}
                    </div>
                    <div className="text-xs text-slate-500">Last Update</div>
                    <div className="text-slate-300 font-mono text-xs">
                        {formatTime(timestamp)}
                    </div>
                </div>
            </div>

            <div className="h-40 w-full mt-auto">
                {history.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={history}>
                            <XAxis dataKey="time" hide />
                            <YAxis
                                domain={['auto', 'auto']}
                                hide
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                itemStyle={{ color: '#fff' }}
                                labelStyle={{ display: 'none' }}
                                formatter={(value: number | string | undefined) => [`$${Number(value || 0).toFixed(2)}`, 'Price']}
                            />
                            <Line
                                type="monotone"
                                dataKey="price"
                                stroke="#10b981"
                                strokeWidth={2}
                                dot={false}
                                isAnimationActive={false} // Disable animation for real-time performance
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-600 text-xs">
                        Waiting for data...
                    </div>
                )}
            </div>
        </div>
    );
};
