import { useEffect, useState } from "react";
import { ensureDeviceId, getDeviceId } from "@/utils/device-id";

/**
 * Hook to get the device ID
 * Ensures the device ID exists and returns it
 * @returns The device ID or null if not yet loaded
 */
export function useDeviceId() {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDeviceId = async () => {
      try {
        const id = await ensureDeviceId();
        setDeviceId(id);
      } catch (error) {
        console.error("Error loading device ID:", error);
        setDeviceId(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadDeviceId();
  }, []);

  return { deviceId, isLoading };
}

/**
 * Hook to get the device ID without ensuring it exists
 * Useful when you just want to read the existing ID
 * @returns The device ID or null if it doesn't exist
 */
export function useDeviceIdReadOnly() {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDeviceId = async () => {
      try {
        const id = await getDeviceId();
        setDeviceId(id);
      } catch (error) {
        console.error("Error loading device ID:", error);
        setDeviceId(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadDeviceId();
  }, []);

  return { deviceId, isLoading };
}
