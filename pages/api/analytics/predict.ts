import type { NextApiRequest, NextApiResponse } from 'next';
import { predictDelivery, detectDelayRisk } from '@/lib/ai-prediction';
import connectDB from '../mongodb';
import { Parcel, ParcelEvent, Analytics } from '@/lib/models';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { parcelId, route } = req.body;

    if (!parcelId) {
      return res.status(400).json({ error: 'Missing parcelId' });
    }

    await connectDB();
    
    const parcel = await Parcel.findOne({ parcelId: parseInt(parcelId) });
    
    if (!parcel) {
      return res.status(404).json({ error: 'Parcel not found' });
    }

    const events = await ParcelEvent.find({ parcelId: parseInt(parcelId) });
    
    // Get historical data
    const analytics = await Analytics.findOne({ companyId: parcel.companyId })
      .sort({ date: -1 });

    const prediction = await predictDelivery({
      route: route || 'intercity',
      createdAt: parcel.createdAt.getTime() / 1000,
      currentStatus: getStatusNumber(parcel.status),
      eventsCount: events.length,
      historicalData: analytics ? {
        averageDeliveryTime: analytics.averageDeliveryTime || 0,
        delayCount: analytics.delayCount || 0,
      } : undefined,
    });

    const isAtRisk = detectDelayRisk(
      prediction.estimatedDelivery,
      new Date(),
      events.length
    );

    res.status(200).json({
      success: true,
      prediction: {
        ...prediction,
        isAtRisk,
      },
    });
  } catch (error: any) {
    console.error('Error predicting delivery:', error);
    res.status(500).json({ error: error.message || 'Failed to predict delivery' });
  }
}

function getStatusNumber(status: string): number {
  const statusMap: { [key: string]: number } = {
    Created: 0,
    'Picked Up': 1,
    'In Transit': 2,
    'Arrived Hub': 3,
    'Left Hub': 4,
    'Out for Delivery': 5,
    Delivered: 6,
    'Failed Attempt': 7,
    Returned: 8,
  };
  return statusMap[status] || 0;
}

