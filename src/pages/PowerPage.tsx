import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Power, Fan, Activity, ToggleLeft, ToggleRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PowerGraph from "@/components/PowerGraph";
import { getDayPowerData, getWeekPowerData } from "@/utils/powerUtils";
import { Link } from "react-router-dom";

const PowerPage = () => {
  const [currentView, setCurrentView] = useState<'day' | 'week'>('day');
  const [graphType, setGraphType] = useState<'fan' | 'light' | null>(null);
  const [xAxisMode, setXAxisMode] = useState<'session' | 'day'>('session');
  const [dayData, setDayData] = useState<any>({ fan: 0, light: 0, sessions: [] });
  const [weekData, setWeekData] = useState<any>({ fan: 0, light: 0, dailyData: [] });
  const [isLoading, setIsLoading] = useState(true);

  // Fetch power data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      if (currentView === 'day') {
        const data = await getDayPowerData();
        setDayData(data);
      } else {
        const data = await getWeekPowerData();
        setWeekData(data);
      }
      setIsLoading(false);
    };

    fetchData();
    // Refresh data every 60 seconds
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [currentView]);

  // Process data for graph display
  const getGraphData = () => {
    if (currentView === 'day') {
      // Limit to last 10 sessions
      const limitedSessions = [...dayData.sessions].slice(-10);
      return limitedSessions.map((session: any) => ({
        id: session.id.substring(session.id.lastIndexOf('_') + 1),
        fan: session.deviceType === 'fan' ? session.power : 0,
        light: session.deviceType === 'light' ? session.power : 0,
      }));
    } else {
      // Show daily data for the week
      return weekData.dailyData.slice(-10);
    }
  };

  const toggleView = () => {
    setCurrentView(currentView === 'day' ? 'week' : 'day');
    setGraphType(null); // Reset graph selection when toggling view
  };

  const toggleXAxisMode = () => {
    setXAxisMode(xAxisMode === 'session' ? 'day' : 'session');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Button variant="ghost" size="sm" className="mr-2" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
        <Button 
          variant="outline" 
          className="flex items-center" 
          onClick={toggleView}
        >
          {currentView === 'day' ? (
            <>
              <ToggleLeft className="mr-2 h-4 w-4" />
              Day View
            </>
          ) : (
            <>
              <ToggleRight className="mr-2 h-4 w-4" />
              Week View
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        {/* Fan Power Card */}
        <Card 
          className={`overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${graphType === 'fan' ? 'ring-2 ring-cyan-500' : ''}`}
          onClick={() => setGraphType(graphType === 'fan' ? null : 'fan')}
        >
          <CardHeader className="bg-gradient-to-r from-cyan-50 to-cyan-100 pb-2">
            <CardTitle className="flex items-center text-lg">
              <Fan className="mr-2 h-5 w-5 text-cyan-600" />
              Fan Power Consumption
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-3xl font-bold text-gray-800">
              {currentView === 'day' ? dayData.fan.toFixed(2) : weekData.fan.toFixed(2)} W
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {currentView === 'day' ? 'Today' : 'Last 7 days'}
            </p>
          </CardContent>
        </Card>

        {/* Light Power Card */}
        <Card 
          className={`overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${graphType === 'light' ? 'ring-2 ring-purple-500' : ''}`}
          onClick={() => setGraphType(graphType === 'light' ? null : 'light')}
        >
          <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100 pb-2">
            <CardTitle className="flex items-center text-lg">
              <Activity className="mr-2 h-5 w-5 text-purple-600" />
              Light Power Consumption
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-3xl font-bold text-gray-800">
              {currentView === 'day' ? dayData.light.toFixed(2) : weekData.light.toFixed(2)} W
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {currentView === 'day' ? 'Today' : 'Last 7 days'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Graph Section */}
      {graphType && (
        <div className="mb-6">
          {currentView === 'week' && (
            <div className="flex justify-end mb-4">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex items-center text-sm" 
                onClick={toggleXAxisMode}
              >
                {xAxisMode === 'session' ? (
                  <>
                    <ToggleLeft className="mr-1 h-3 w-3" />
                    By Session
                  </>
                ) : (
                  <>
                    <ToggleRight className="mr-1 h-3 w-3" />
                    By Day
                  </>
                )}
              </Button>
            </div>
          )}

          <PowerGraph 
            title={`${graphType === 'fan' ? 'Fan' : 'Light'} Power Consumption`}
            data={getGraphData()}
            xAxisKey={currentView === 'day' ? 'id' : (xAxisMode === 'session' ? 'id' : 'date')}
            xAxisLabel={currentView === 'day' ? 'Session' : (xAxisMode === 'session' ? 'Session' : 'Day')}
            deviceType={graphType}
          />
        </div>
      )}
    </div>
  );
};

export default PowerPage;
