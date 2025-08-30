
import React from 'react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChartLine, Power } from "lucide-react";

interface PowerGraphProps {
  title: string;
  data: any[];
  xAxisKey: string;
  xAxisLabel: string;
  deviceType: 'fan' | 'light' | 'both';
}

const PowerGraph = ({ title, data, xAxisKey, xAxisLabel, deviceType }: PowerGraphProps) => {
  const chartConfig = {
    fan: { color: "#0891b2" }, // cyan-600
    light: { color: "#9333ea" }, // purple-600
  };

  return (
    <Card className="w-full my-6 animate-fade-in">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center text-lg">
          <Power className="mr-2 h-5 w-5 text-red-600" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 h-64">
        {data && data.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-full">
            <BarChart data={data} margin={{ top: 5, right: 20, bottom: 25, left: 20 }}>
              {(deviceType === 'fan' || deviceType === 'both') && (
                <Bar dataKey="fan" fill="#0891b2" name="Fan" />
              )}
              {(deviceType === 'light' || deviceType === 'both') && (
                <Bar dataKey="light" fill="#9333ea" name="Light" />
              )}
              <CartesianGrid stroke="#ccc" strokeDasharray="5 5" opacity={0.4} />
              <XAxis 
                dataKey={xAxisKey} 
                padding={{ left: 10, right: 10 }} 
                tick={{ fontSize: 12 }} 
                label={{ value: xAxisLabel, position: "insideBottom", offset: -15 }} 
              />
              <YAxis 
                padding={{ top: 10, bottom: 10 }} 
                tick={{ fontSize: 12 }} 
                label={{ value: "Power (watts)", angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' } }} 
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend verticalAlign="top" height={36} />
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="flex flex-col items-center space-y-2">
              <Power className="h-10 w-10" />
              <p>No power data available</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PowerGraph;
