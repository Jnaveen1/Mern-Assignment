import React from 'react';
import { CloudSun, CloudRain, Sun, Cloud, Thermometer } from 'lucide-react';

export const WeatherBadge = ({ weather }) => {
  if (!weather) return null;

  const getWeatherIcon = (description) => {
    const desc = (description || '').toLowerCase();
    if (desc.includes('rain')) return <CloudRain className="w-3.5 h-3.5 text-blue-400" />;
    if (desc.includes('sun') || desc.includes('clear')) return <Sun className="w-3.5 h-3.5 text-amber-400" />;
    if (desc.includes('few') || desc.includes('partly')) return <CloudSun className="w-3.5 h-3.5 text-sky-400" />;
    return <Cloud className="w-3.5 h-3.5 text-slate-400" />;
  };

  return (
    <div className="flex items-center gap-1.5 bg-sky-950/60 border border-sky-800/50 text-sky-300 px-2.5 py-1 rounded-md text-xs font-medium shadow-sm">
      {getWeatherIcon(weather.description)}
      <span>
        {weather.temp}°C, <span className="capitalize">{weather.description}</span>
      </span>
    </div>
  );
};
