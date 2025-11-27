// AI Prediction Service for delivery estimates

interface PredictionInput {
  route: string;
  createdAt: number;
  currentStatus: number;
  eventsCount: number;
  historicalData?: {
    averageDeliveryTime: number;
    delayCount: number;
  };
}

interface PredictionOutput {
  estimatedDelivery: Date;
  confidence: number;
  delayProbability: number;
  riskLevel: "low" | "medium" | "high";
}

export async function predictDelivery(input: PredictionInput): Promise<PredictionOutput> {
  // Base delivery times (in hours) by route type
  const baseTimes: { [key: string]: number } = {
    local: 12,
    intercity: 24,
    interstate: 48,
    international: 120,
  };

  const baseTime = baseTimes[input.route] || 24;
  
  // Adjust based on current status
  const statusMultipliers: { [key: number]: number } = {
    0: 1.0, // Created
    1: 0.9, // Picked Up
    2: 0.7, // In Transit
    3: 0.5, // Arrived Hub
    4: 0.4, // Left Hub
    5: 0.2, // Out for Delivery
  };

  const multiplier = statusMultipliers[input.currentStatus] || 1.0;
  const remainingHours = baseTime * multiplier;

  // Use historical data if available
  let adjustedHours = remainingHours;
  if (input.historicalData) {
    const historicalAvg = input.historicalData.averageDeliveryTime / (60 * 60 * 1000); // Convert to hours
    adjustedHours = (remainingHours + historicalAvg) / 2;
  }

  const estimatedDelivery = new Date(
    input.createdAt * 1000 + adjustedHours * 60 * 60 * 1000
  );

  // Calculate delay probability based on events count and historical data
  let delayProbability = 0.1; // Base 10%
  if (input.eventsCount > 5) delayProbability += 0.2;
  if (input.historicalData && input.historicalData.delayCount > 0) {
    delayProbability += 0.3;
  }

  // Determine risk level
  let riskLevel: "low" | "medium" | "high" = "low";
  if (delayProbability > 0.5) riskLevel = "high";
  else if (delayProbability > 0.3) riskLevel = "medium";

  // Calculate confidence (higher if we have historical data)
  const confidence = input.historicalData ? 0.85 : 0.65;

  return {
    estimatedDelivery,
    confidence,
    delayProbability,
    riskLevel,
  };
}

export function detectDelayRisk(
  estimatedDelivery: Date,
  currentTime: Date,
  eventsCount: number
): boolean {
  const timeDiff = estimatedDelivery.getTime() - currentTime.getTime();
  const hoursRemaining = timeDiff / (1000 * 60 * 60);
  
  // If less than 6 hours remaining and still not out for delivery
  return hoursRemaining < 6 && eventsCount < 4;
}

export function suggestRouteOptimization(
  currentRoute: string,
  delays: number
): string[] {
  const suggestions: string[] = [];
  
  if (delays > 2) {
    suggestions.push("Consider using alternative hubs to reduce congestion");
    suggestions.push("Split large shipments across multiple routes");
  }
  
  if (currentRoute === "interstate" && delays > 1) {
    suggestions.push("Consider intermediate hubs for faster processing");
  }
  
  return suggestions;
}

