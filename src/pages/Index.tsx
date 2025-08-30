
import { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set } from "firebase/database";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Home, Fan, Thermometer, Droplets, Activity, 
  Power, Info, Settings, Menu, ChartLine, Book 
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import DataGraph from "@/components/DataGraph";
import { firebaseConfig } from "../config/firebase";
import { calculateSessionPower, storePowerSession } from "@/utils/powerUtils";
import { useNavigate } from "react-router-dom";

const SmartHomeControl = () => {
  const navigate = useNavigate();
  const [showLanding, setShowLanding] = useState(true);
  const [currentTab, setCurrentTab] = useState("dashboard");
  const [sensorData, setSensorData] = useState({
    Temperature: 0,
    Humidity: 0,
    Motion: false,
    Light: false,
    Fan: false
  });
  
  const [fanOnDisabled, setFanOnDisabled] = useState(false);
  const [fanOffDisabled, setFanOffDisabled] = useState(false);
  const [lightOnDisabled, setLightOnDisabled] = useState(false);
  const [lightOffDisabled, setLightOffDisabled] = useState(false);
  const [fanState, setFanState] = useState("");
  const [lightState, setLightState] = useState("");
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null);
  
  // Data for graphs
  const [sensorHistory, setSensorHistory] = useState({
    temperature: [] as {time: string, value: number}[],
    humidity: [] as {time: string, value: number}[],
    motion: [] as {time: string, value: boolean}[],
    light: [] as {time: string, value: boolean}[],
    fan: [] as {time: string, value: boolean}[]
  });

  // Track device status for power consumption calculation
  const [deviceStatus, setDeviceStatus] = useState({
    fan: { 
      status: false, 
      lastOn: 0, 
      lastOff: 0,
      tracking: false
    },
    light: { 
      status: false, 
      lastOn: 0, 
      lastOff: 0,
      tracking: false
    }
  });

  useEffect(() => {
    const app = initializeApp(firebaseConfig);
    const db = getDatabase(app);

    const smartHomeRef = ref(db, "SmartHome");
    onValue(smartHomeRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSensorData(data);
        
        // Update sensor history
        const timestamp = new Date().toISOString();
        
        setSensorHistory(prev => {
          // Limit arrays to last 20 values
          const limitArray = (arr: any[], newItem: any) => {
            const newArr = [...arr, newItem];
            if (newArr.length > 20) {
              return newArr.slice(newArr.length - 20);
            }
            return newArr;
          };
          
          return {
            temperature: limitArray(prev.temperature, { time: timestamp, value: data.Temperature }),
            humidity: limitArray(prev.humidity, { time: timestamp, value: data.Humidity }),
            motion: limitArray(prev.motion, { time: timestamp, value: data.Motion }),
            light: limitArray(prev.light, { time: timestamp, value: data.Light }),
            fan: limitArray(prev.fan, { time: timestamp, value: data.Fan })
          };
        });
        
        // Track power consumption for fan
        if (data.Fan !== deviceStatus.fan.status) {
          const now = Date.now();
          
          if (data.Fan) {
            // Fan turned on
            setDeviceStatus(prev => ({
              ...prev,
              fan: {
                ...prev.fan,
                status: true,
                lastOn: now,
                tracking: true
              }
            }));
          } else if (deviceStatus.fan.tracking) {
            // Fan turned off - calculate power
            const powerUsed = calculateSessionPower('fan', deviceStatus.fan.lastOn, now);
            storePowerSession('fan', powerUsed);
            
            setDeviceStatus(prev => ({
              ...prev,
              fan: {
                ...prev.fan,
                status: false,
                lastOff: now,
                tracking: false
              }
            }));
          }
        }
        
        // Track power consumption for light
        if (data.Light !== deviceStatus.light.status) {
          const now = Date.now();
          
          if (data.Light) {
            // Light turned on
            setDeviceStatus(prev => ({
              ...prev,
              light: {
                ...prev.light,
                status: true,
                lastOn: now,
                tracking: true
              }
            }));
          } else if (deviceStatus.light.tracking) {
            // Light turned off - calculate power
            const powerUsed = calculateSessionPower('light', deviceStatus.light.lastOn, now);
            storePowerSession('light', powerUsed);
            
            setDeviceStatus(prev => ({
              ...prev,
              light: {
                ...prev.light,
                status: false,
                lastOff: now,
                tracking: false
              }
            }));
          }
        }
      }
    });
  }, [deviceStatus.fan.status, deviceStatus.fan.tracking, deviceStatus.light.status, deviceStatus.light.tracking]);

  const navigateTo = (section) => {
    setShowLanding(false);
    setCurrentTab(section);
    
    // Handle navigation to external routes
    if (section === 'power') {
      navigate('/power');
    } else if (section === 'guide') {
      navigate('/guide');
    }
  };

  const toggleFan = (action) => {
    const app = initializeApp(firebaseConfig);
    const db = getDatabase(app);

    if (action === "on") {
      if (fanState !== "on") {
        set(ref(db, "control/fansend"), "on");
        setFanState("on");
        setFanOffDisabled(true);
        setFanOnDisabled(false);
      } else {
        set(ref(db, "control/fansend"), "mon");
        setFanState("mon");
        setFanOffDisabled(false);
        setFanOnDisabled(false);
      }
    } else {
      if (fanState !== "off") {
        set(ref(db, "control/fansend"), "off");
        setFanState("off");
        setFanOnDisabled(true);
        setFanOffDisabled(false);
      } else {
        set(ref(db, "control/fansend"), "moff");
        setFanState("moff");
        setFanOnDisabled(false);
        setFanOffDisabled(false);
      }
    }
  };

  const toggleLight = (action) => {
    const app = initializeApp(firebaseConfig);
    const db = getDatabase(app);

    if (action === "on") {
      if (lightState !== "on") {
        set(ref(db, "control/lightsend"), "on");
        setLightState("on");
        setLightOffDisabled(true);
        setLightOnDisabled(false);
      } else {
        set(ref(db, "control/lightsend"), "lon");
        setLightState("lon");
        setLightOffDisabled(false);
        setLightOnDisabled(false);
      }
    } else {
      if (lightState !== "off") {
        set(ref(db, "control/lightsend"), "off");
        setLightState("off");
        setLightOnDisabled(true);
        setLightOffDisabled(false);
      } else {
        set(ref(db, "control/lightsend"), "loff");
        setLightState("loff");
        setLightOnDisabled(false);
        setLightOffDisabled(false);
      }
    }
  };

  // Calculate temperature and humidity progress
  const tempProgress = (sensorData.Temperature / 50) * 100;
  const humProgress = sensorData.Humidity;

  // Handle sensor card click for graph display
  const handleSensorCardClick = (sensor: string) => {
    setSelectedSensor(selectedSensor === sensor ? null : sensor);
  };

  if (showLanding) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-blue-500 to-cyan-400 text-white">
        <div className="text-center mx-4 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold mb-8">
            Motion Detection Smart Home
          </h1>
          <p className="text-xl md:text-2xl mb-10 max-w-xl mx-auto opacity-90">
            Monitor and control your home environment with real-time sensors and automation
          </p>
          <Button 
            size="lg" 
            onClick={() => navigateTo('dashboard')}
            className="bg-white text-blue-600 hover:bg-blue-50 hover:text-blue-700 text-lg px-8 py-6 rounded-full shadow-lg transition-all duration-300 hover:shadow-xl"
          >
            Let's Go
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md">
        <div className="container mx-auto p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Home className="h-6 w-6" />
              <h1 className="text-xl font-bold">Smart Home Control</h1>
            </div>
            <Menu className="block md:hidden h-6 w-6" />
          </div>
        </div>
      </header>

      <div className="container mx-auto p-4">
        <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
          <TabsList className="grid grid-cols-3 md:grid-cols-5 gap-2 mb-6 bg-transparent">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700">
              <Home className="mr-2 h-4 w-4" /> Dashboard
            </TabsTrigger>
            <TabsTrigger value="auto" className="data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700">
              <Settings className="mr-2 h-4 w-4" /> Auto Mode
            </TabsTrigger>
            <TabsTrigger value="manual" className="data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700">
              <Power className="mr-2 h-4 w-4" /> Manual Mode
            </TabsTrigger>
            <TabsTrigger value="power" className="data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700" onClick={() => navigateTo('power')}>
              <Activity className="mr-2 h-4 w-4" /> Power
            </TabsTrigger>
            <TabsTrigger value="guide" className="data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700" onClick={() => navigateTo('guide')}>
              <Book className="mr-2 h-4 w-4" /> User Guide
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-0">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Dashboard</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Temperature card */}
                <Card className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Thermometer className="mr-2 h-5 w-5 text-blue-600" />
                      Temperature
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="text-3xl font-bold text-gray-800">{sensorData.Temperature}°C</div>
                  </CardContent>
                </Card>

                {/* Humidity card */}
                <Card className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Droplets className="mr-2 h-5 w-5 text-green-600" />
                      Humidity
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="text-3xl font-bold text-gray-800">{sensorData.Humidity}%</div>
                  </CardContent>
                </Card>

                {/* Motion card */}
                <Card className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardHeader className="bg-gradient-to-r from-amber-50 to-amber-100 pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Activity className="mr-2 h-5 w-5 text-amber-600" />
                      Motion
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-lg text-gray-700">Status:</span>
                      <StatusBadge status={sensorData.Motion} />
                    </div>
                  </CardContent>
                </Card>

                {/* Light card */}
                <Card className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100 pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Power className="mr-2 h-5 w-5 text-purple-600" />
                      Light
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-lg text-gray-700">Status:</span>
                      <StatusBadge status={sensorData.Light} />
                    </div>
                  </CardContent>
                </Card>

                {/* Fan card */}
                <Card className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardHeader className="bg-gradient-to-r from-cyan-50 to-cyan-100 pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Fan className="mr-2 h-5 w-5 text-cyan-600" />
                      Fan
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-lg text-gray-700">Status:</span>
                      <StatusBadge status={sensorData.Fan} />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="auto" className="mt-0">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Automatic Mode</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Temperature card */}
                <Card 
                  className={`cursor-pointer hover:shadow-md transition-shadow ${selectedSensor === 'temperature' ? 'ring-2 ring-blue-500' : ''}`}
                  onClick={() => handleSensorCardClick('temperature')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Thermometer className="mr-2 h-5 w-5 text-blue-600" />
                      Temperature
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <Progress value={tempProgress} className="h-2" />
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>0°C</span>
                        <span>{sensorData.Temperature}°C</span>
                        <span>50°C</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Humidity card */}
                <Card 
                  className={`cursor-pointer hover:shadow-md transition-shadow ${selectedSensor === 'humidity' ? 'ring-2 ring-green-500' : ''}`}
                  onClick={() => handleSensorCardClick('humidity')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Droplets className="mr-2 h-5 w-5 text-green-600" />
                      Humidity
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <Progress value={humProgress} className="h-2" />
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>0%</span>
                        <span>{sensorData.Humidity}%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Motion card */}
                <Card 
                  className={`cursor-pointer hover:shadow-md transition-shadow ${selectedSensor === 'motion' ? 'ring-2 ring-amber-500' : ''}`}
                  onClick={() => handleSensorCardClick('motion')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Activity className="mr-2 h-5 w-5 text-amber-600" />
                      Motion Detection
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <Alert className={sensorData.Motion ? "bg-amber-50 border-amber-200" : "bg-gray-50"}>
                      <AlertDescription className="flex items-center justify-between">
                        <span>Current status:</span>
                        <StatusBadge status={sensorData.Motion} />
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>

                {/* Fan card */}
                <Card 
                  className={`cursor-pointer hover:shadow-md transition-shadow ${selectedSensor === 'fan' ? 'ring-2 ring-cyan-500' : ''}`}
                  onClick={() => handleSensorCardClick('fan')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Fan className="mr-2 h-5 w-5 text-cyan-600" />
                      Fan Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <Alert className={sensorData.Fan ? "bg-cyan-50 border-cyan-200" : "bg-gray-50"}>
                      <AlertDescription className="flex items-center justify-between">
                        <span>Current status:</span>
                        <StatusBadge status={sensorData.Fan} />
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>

                {/* Light card */}
                <Card 
                  className={`cursor-pointer hover:shadow-md transition-shadow ${selectedSensor === 'light' ? 'ring-2 ring-purple-500' : ''}`}
                  onClick={() => handleSensorCardClick('light')}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center text-lg">
                      <Power className="mr-2 h-5 w-5 text-purple-600" />
                      Light Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <Alert className={sensorData.Light ? "bg-purple-50 border-purple-200" : "bg-gray-50"}>
                      <AlertDescription className="flex items-center justify-between">
                        <span>Current status:</span>
                        <StatusBadge status={sensorData.Light} />
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              </div>
              
              {/* Graph section - shows when a sensor is selected */}
              {selectedSensor && (
                <>
                  {selectedSensor === 'temperature' && (
                    <DataGraph 
                      title="Temperature History" 
                      data={sensorHistory.temperature}
                      yAxisLabel="Temperature (°C)" 
                      color="#3b82f6" 
                    />
                  )}
                  
                  {selectedSensor === 'humidity' && (
                    <DataGraph 
                      title="Humidity History" 
                      data={sensorHistory.humidity}
                      yAxisLabel="Humidity (%)" 
                      color="#22c55e" 
                    />
                  )}
                  
                  {selectedSensor === 'motion' && (
                    <DataGraph 
                      title="Motion Detection History" 
                      data={sensorHistory.motion}
                      yAxisLabel="Motion" 
                      color="#f59e0b" 
                      isBinary={true}
                    />
                  )}
                  
                  {selectedSensor === 'light' && (
                    <DataGraph 
                      title="Light Status History" 
                      data={sensorHistory.light}
                      yAxisLabel="Light" 
                      color="#9333ea" 
                      isBinary={true}
                    />
                  )}
                  
                  {selectedSensor === 'fan' && (
                    <DataGraph 
                      title="Fan Status History" 
                      data={sensorHistory.fan}
                      yAxisLabel="Fan" 
                      color="#0891b2" 
                      isBinary={true}
                    />
                  )}
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="manual" className="mt-0">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">Manual Mode</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Fan className="mr-2 h-5 w-5 text-cyan-600" />
                      Fan Control
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Status:</span>
                        <StatusBadge status={sensorData.Fan} />
                      </div>
                      <div className="flex space-x-4">
                        <Button 
                          className="bg-cyan-600 hover:bg-cyan-700 flex-1" 
                          onClick={() => toggleFan('on')} 
                          disabled={fanOnDisabled}
                        >
                          Turn On
                        </Button>
                        <Button 
                          variant="outline" 
                          className="border-cyan-600 text-cyan-600 hover:bg-cyan-50 flex-1" 
                          onClick={() => toggleFan('off')} 
                          disabled={fanOffDisabled}
                        >
                          Turn Off
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      <Power className="mr-2 h-5 w-5 text-purple-600" />
                      Light Control
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Status:</span>
                        <StatusBadge status={sensorData.Light} />
                      </div>
                      <div className="flex space-x-4">
                        <Button 
                          className="bg-purple-600 hover:bg-purple-700 flex-1" 
                          onClick={() => toggleLight('on')} 
                          disabled={lightOnDisabled}
                        >
                          Turn On
                        </Button>
                        <Button 
                          variant="outline" 
                          className="border-purple-600 text-purple-600 hover:bg-purple-50 flex-1" 
                          onClick={() => toggleLight('off')} 
                          disabled={lightOffDisabled}
                        >
                          Turn Off
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SmartHomeControl;
