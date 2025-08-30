
import { getDatabase, ref, set, get, child } from "firebase/database";
import { initializeApp } from "firebase/app";
import { firebaseConfig } from "../config/firebase";

// Constants for power consumption
const FAN_POWER_RATE = 1; // watts per minute
const LIGHT_POWER_RATE = 0.25; // watts per minute

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Calculate power consumption for a session
export const calculateSessionPower = (deviceType: 'fan' | 'light', startTime: number, endTime: number): number => {
  const durationMinutes = (endTime - startTime) / (60 * 1000); // Convert ms to minutes
  const powerRate = deviceType === 'fan' ? FAN_POWER_RATE : LIGHT_POWER_RATE;
  return durationMinutes * powerRate;
};

// Store power consumption data for a session
export const storePowerSession = async (deviceType: 'fan' | 'light', power: number) => {
  try {
    // Get current date to determine day key
    const today = new Date();
    const dayKey = `day${today.getDate()}`;
    
    // Get existing sessions for today
    const powerRef = ref(db, `power10/${dayKey}`);
    const snapshot = await get(powerRef);
    
    let sessions = {};
    if (snapshot.exists()) {
      sessions = snapshot.val();
    }
    
    // Create a new session ID
    const sessionId = `session_${Date.now()}`;
    sessions[sessionId] = {
      deviceType,
      power,
      timestamp: Date.now()
    };
    
    // Store the session
    await set(ref(db, `power10/${dayKey}`), sessions);
    return true;
  } catch (error) {
    console.error("Error storing power session:", error);
    return false;
  }
};

// Get power consumption data for the current day
export const getDayPowerData = async () => {
  try {
    const today = new Date();
    const dayKey = `day${today.getDate()}`;
    
    const snapshot = await get(ref(db, `power10/${dayKey}`));
    
    if (!snapshot.exists()) {
      return { fan: 0, light: 0, sessions: [] };
    }
    
    const sessions = snapshot.val();
    
    // Calculate total power consumption for fan and light
    let fanPower = 0;
    let lightPower = 0;
    const sessionData = [];
    
    Object.keys(sessions).forEach(sessionId => {
      const session = sessions[sessionId];
      if (session.deviceType === 'fan') {
        fanPower += session.power;
      } else {
        lightPower += session.power;
      }
      
      sessionData.push({
        id: sessionId,
        ...session
      });
    });
    
    return {
      fan: fanPower,
      light: lightPower,
      sessions: sessionData.sort((a, b) => a.timestamp - b.timestamp)
    };
  } catch (error) {
    console.error("Error getting day power data:", error);
    return { fan: 0, light: 0, sessions: [] };
  }
};

// Get power consumption data for the past week
export const getWeekPowerData = async () => {
  try {
    const today = new Date();
    const powerData = { fan: 0, light: 0, dailyData: [] };
    
    // Get data for the last 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dayKey = `day${date.getDate()}`;
      
      const snapshot = await get(ref(db, `power10/${dayKey}`));
      
      if (snapshot.exists()) {
        const sessions = snapshot.val();
        let dayFanPower = 0;
        let dayLightPower = 0;
        
        Object.keys(sessions).forEach(sessionId => {
          const session = sessions[sessionId];
          if (session.deviceType === 'fan') {
            dayFanPower += session.power;
            powerData.fan += session.power;
          } else {
            dayLightPower += session.power;
            powerData.light += session.power;
          }
        });
        
        powerData.dailyData.push({
          day: dayKey,
          date: date.toLocaleDateString(),
          fan: dayFanPower,
          light: dayLightPower
        });
      } else {
        powerData.dailyData.push({
          day: dayKey,
          date: date.toLocaleDateString(),
          fan: 0,
          light: 0
        });
      }
    }
    
    return powerData;
  } catch (error) {
    console.error("Error getting week power data:", error);
    return { fan: 0, light: 0, dailyData: [] };
  }
};
