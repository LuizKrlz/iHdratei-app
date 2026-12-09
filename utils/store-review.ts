import * as StoreReview from "expo-store-review";
import { storage } from "./storage";

export async function checkAndRequestReview() {
    // Check if we already requested a review
    const hasRequested = await storage.getHasRequestedReview();
    if (hasRequested) return;

    // Check if app has been used for more than 3 days
    const firstLaunch = await storage.getFirstLaunchDate();
    const now = Date.now();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;

    if (now - firstLaunch > threeDaysMs) {
        // Check if store review is supported
        if (await StoreReview.hasAction()) {
            await StoreReview.requestReview();
            // Mark as requested so we don't ask again
            await storage.setHasRequestedReview(true);
        }
    }
}
