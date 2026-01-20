import { storage } from "./storage";

/**
 * Generates a UUID v4 string
 * Uses a simple implementation that works in React Native/Expo
 */
function generateDeviceId(): string {
  // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  // where x is any hexadecimal digit and y is one of 8, 9, A, or B
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Ensures a device ID exists, generating one if necessary
 * This function should be called during app initialization
 * @returns The device ID (existing or newly generated)
 */
export async function ensureDeviceId(): Promise<string> {
  try {
    // Try to get existing device ID
    const existingId = await storage.getDeviceId();
    
    if (existingId) {
      return existingId;
    }

    // Generate new device ID if none exists
    const newId = generateDeviceId();
    await storage.setDeviceId(newId);
    
    return newId;
  } catch (error) {
    console.error("Error ensuring device ID:", error);
    // Return a fallback ID if storage fails
    // This should rarely happen, but we need to handle it
    return generateDeviceId();
  }
}

/**
 * Gets the current device ID without generating a new one
 * @returns The device ID or null if it doesn't exist
 */
export async function getDeviceId(): Promise<string | null> {
  try {
    return await storage.getDeviceId();
  } catch (error) {
    console.error("Error getting device ID:", error);
    return null;
  }
}
