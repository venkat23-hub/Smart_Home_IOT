
import React from 'react';
import { useEffect, useState } from 'react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChartLine, Clock } from "lucide-react";

interface DataPoint {
  time: string;
  value: number | boolean;
}

interface DataGraphProps {
  title: string;
  data: DataPoint[];
  yAxisLabel?: string;
  color?: string;
  isBinary?: boolean;
}

const formatTime = (time: string) => {
  const date = new Date(time);
  return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
};

const DataGraph = ({ title, data, yAxisLabel = "Value", color = "#2563eb", isBinary = false }: DataGraphProps) => {
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    if (data && data.length > 0) {
      // Process data for the chart
      const processed = data.map(point => ({
        time: formatTime(point.time),
        value: isBinary ? (point.value ? 1 : 0) : point.value
      }));

      setChartData(processed);
    }
  }, [data, isBinary]);

  const chartConfig = {
    value: { color },
  };

  return (
    <Card className="w-full my-6 animate-fade-in">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center text-lg">
          <ChartLine className="mr-2 h-5 w-5 text-blue-600" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 h-64">
        {chartData.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-full">
            <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 25, left: 20 }}>
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={color} 
                strokeWidth={2} 
                dot={{ stroke: color, strokeWidth: 2, fill: "white", r: 3 }} 
              />
              <CartesianGrid stroke="#ccc" strokeDasharray="5 5" opacity={0.4} />
              <XAxis 
                dataKey="time" 
                padding={{ left: 10, right: 10 }} 
                tick={{ fontSize: 12 }} 
                label={{ value: "Time", position: "insideBottom", offset: -15 }} 
              />
              <YAxis 
                domain={isBinary ? [0, 1] : ["auto", "auto"]} 
                padding={{ top: 10, bottom: 10 }} 
                tick={{ fontSize: 12 }} 
                tickFormatter={isBinary ? (value) => value === 1 ? "On" : "Off" : undefined}
                label={{ value: yAxisLabel, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' } }} 
              />
              <ChartTooltip content={<ChartTooltipContent />} />
            </LineChart>
          </ChartContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="flex flex-col items-center space-y-2">
              <Clock className="h-10 w-10" />
              <p>No data available yet</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DataGraph;
