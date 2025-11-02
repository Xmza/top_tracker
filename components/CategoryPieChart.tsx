import React, { useState } from 'react';
import { ICategory } from '../types';
import { formatTimeShort } from '../utils/time';

interface PieChartProps {
  data: { [key: string]: number };
  allCategories: ICategory[];
}

const CategoryPieChart: React.FC<PieChartProps> = ({ data, allCategories }) => {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  const total = Object.values(data).reduce((acc, value) => acc + value, 0);

  if (total === 0) {
    return <div className="text-center text-slate-500 dark:text-slate-400 p-4 h-full flex items-center justify-center">Нет данных для диаграммы</div>;
  }

  const categoryMap = new Map(allCategories.map(cat => [cat.name, cat]));

  const sortedData = Object.entries(data)
    .filter(([, value]) => value > 0)
    .sort(([, a], [, b]) => b - a);
  
  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  let cumulativePercent = 0;

  const tailwindColorToFillClass = (twClass: string) => {
    return twClass.startsWith('bg-') ? `fill-${twClass.substring(3)}` : 'fill-slate-500';
  }

  return (
    <div className="flex flex-col md:flex-row items-center gap-6 h-full">
      <div className="relative w-48 h-48 flex-shrink-0">
        <svg viewBox="-1.1 -1.1 2.2 2.2" style={{ transform: 'rotate(-90deg)' }}>
          <g>
            {sortedData.map(([key, value]) => {
              const percent = value / total;
              const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
              cumulativePercent += percent;
              const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
              const largeArcFlag = percent > 0.5 ? 1 : 0;
              
              const pathData = [
                `M ${startX} ${startY}`, // Move
                `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`, // Arc
                `L 0 0`, // Line to center
              ].join(' ');
              
              const colorClass = categoryMap.get(key)?.color || 'bg-slate-500';
              const fillClass = tailwindColorToFillClass(colorClass);
              const isHovered = hoveredSegment === key;

              return (
                <path 
                  key={key} 
                  d={pathData} 
                  className={fillClass}
                  style={{
                    transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                    transformOrigin: 'center center',
                    transition: 'transform 0.2s ease-out, opacity 0.2s',
                    opacity: hoveredSegment && !isHovered ? 0.5 : 1,
                  }}
                  onMouseEnter={() => setHoveredSegment(key)}
                  onMouseLeave={() => setHoveredSegment(null)}
                />
              );
            })}
          </g>
          <circle cx="0" cy="0" r="0.6" className="fill-slate-100 dark:fill-slate-800" />
        </svg>
      </div>
      <div className="w-full md:w-auto overflow-y-auto max-h-48 pr-2">
        <ul className="space-y-1 text-sm">
          {sortedData.map(([key, value]) => {
            const category = categoryMap.get(key);
            const percentage = (value / total * 100).toFixed(1);
            const isHovered = hoveredSegment === key;
            return (
              <li 
                key={key} 
                className={`flex items-center p-1 rounded-md transition duration-150 ${isHovered ? 'bg-slate-200 dark:bg-slate-700' : ''}`}
                onMouseEnter={() => setHoveredSegment(key)}
                onMouseLeave={() => setHoveredSegment(null)}
              >
                <span className={`w-3 h-3 rounded-sm mr-2 flex-shrink-0 ${category?.color || 'bg-slate-400'}`}></span>
                <span className={`font-semibold w-28 truncate transition ${isHovered ? 'font-bold' : ''}`} title={key}>{key}</span>
                <span className="text-slate-500 dark:text-slate-400 ml-auto whitespace-nowrap">{formatTimeShort(value)} ({percentage}%)</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default CategoryPieChart;