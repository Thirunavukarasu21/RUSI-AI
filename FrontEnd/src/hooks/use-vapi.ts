import { useState, useEffect } from 'react';

export default function useVapi() {
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [isSessionActive, setIsSessionActive] = useState(false);

  useEffect(() => {
    if (isSessionActive) {
      const interval = setInterval(() => {
        setVolumeLevel(Math.random());
      }, 100);
      return () => clearInterval(interval);
    } else {
      setVolumeLevel(0);
    }
  }, [isSessionActive]);

  const toggleCall = () => {
    setIsSessionActive(!isSessionActive);
  };

  return {
    volumeLevel,
    isSessionActive,
    toggleCall,
  };
}
