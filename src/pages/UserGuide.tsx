import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info, Home, Fan, Thermometer, Droplets, Activity, Power, Settings, ToggleLeft, ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const UserGuide = () => {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <Button variant="ghost" size="sm" className="mr-2" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
        <h2 className="text-2xl font-semibold text-gray-800">User Guide</h2>
      </div>
      
      <p className="text-gray-600 mb-6">
        Welcome to your Smart Home Control System. This guide will help you understand how to use all the features of this application.
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Home className="mr-2 h-5 w-5 text-blue-600" />
            Dashboard Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            The Dashboard is your main view for quickly monitoring all sensors in your smart home. Here you can see:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Current temperature in Celsius</li>
            <li>Humidity percentage</li>
            <li>Motion detection status (On/Off)</li>
            <li>Light status (On/Off)</li>
            <li>Fan status (On/Off)</li>
          </ul>
          <p>
            This gives you a quick overview of your home environment and device statuses at a glance.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5 text-blue-600" />
            Automatic Mode
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            The Automatic Mode page provides more detailed monitoring of your smart home sensors:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Temperature and humidity are displayed with progress bars showing their relative values</li>
            <li>Motion detection, light, and fan statuses are shown with clear indicators</li>
            <li><strong>Interactive Graphs:</strong> Click on any sensor card to display a real-time graph of its values over time</li>
            <li>Each graph shows the last 20 recorded values for the selected sensor</li>
            <li>Clicking on a different sensor will replace the current graph with the newly selected sensor's data</li>
          </ul>
          <p>
            These graphs help you understand patterns and changes in your home environment over time.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ToggleLeft className="mr-2 h-5 w-5 text-blue-600" />
            Manual Mode
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            The Manual Mode page gives you direct control over your connected devices:
          </p>
          <ul className="list-disc pl-6 space-y-4">
            <li>
              <div className="font-medium">Fan Control:</div>
              <ul className="list-circle pl-6 space-y-1">
                <li>Click "Turn On" to activate the fan (sends "on" command)</li>
                <li>When fan is on, the "Turn Off" button is enabled and "Turn On" is disabled</li>
                <li>Click "Turn On" again to send "mon" command, which enables both buttons</li>
                <li>Click "Turn Off" to deactivate the fan (sends "off" command)</li>
                <li>When fan is off, the "Turn On" button is enabled and "Turn Off" is disabled</li>
                <li>Click "Turn Off" again to send "moff" command, which enables both buttons</li>
              </ul>
            </li>
            <li>
              <div className="font-medium">Light Control:</div>
              <ul className="list-circle pl-6 space-y-1">
                <li>Click "Turn On" to activate the light (sends "on" command)</li>
                <li>When light is on, the "Turn Off" button is enabled and "Turn On" is disabled</li>
                <li>Click "Turn On" again to send "lon" command, which enables both buttons</li>
                <li>Click "Turn Off" to deactivate the light (sends "off" command)</li>
                <li>When light is off, the "Turn On" button is enabled and "Turn Off" is disabled</li>
                <li>Click "Turn Off" again to send "loff" command, which enables both buttons</li>
              </ul>
            </li>
          </ul>
          <p>
            This gives you full manual control over your connected devices.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Power className="mr-2 h-5 w-5 text-red-600" />
            Power Consumption
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            The Power Consumption page helps you monitor energy usage:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>View power usage for both fan (1 watt/minute) and light (0.25 watts/minute)</li>
            <li>Toggle between Day and Week views to see different time periods</li>
            <li>Day view shows today's total consumption and individual sessions</li>
            <li>Week view shows the last 7 days of consumption data</li>
            <li><strong>Interactive Graphs:</strong> Click on either the Fan or Light card to view detailed power consumption graphs</li>
            <li>In Week view, toggle between Session and Day display on the x-axis</li>
            <li>Graphs are limited to showing 10 data points at a time for clarity</li>
          </ul>
          <p>
            This page helps you understand your energy usage patterns and identify opportunities for energy savings.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Info className="mr-2 h-5 w-5 text-blue-600" />
            Tips for Effective Use
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="list-disc pl-6 space-y-2">
            <li>Check the Dashboard regularly to get a quick overview of your smart home</li>
            <li>Use Automatic Mode to understand patterns in sensor readings over time</li>
            <li>Switch to Manual Mode when you need to directly control devices</li>
            <li>Monitor the Power Consumption page to track energy usage and identify potential savings</li>
            <li>The system automatically tracks and stores power consumption data by day and session</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserGuide;
