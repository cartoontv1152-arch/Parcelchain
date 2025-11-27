import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '../mongodb';
import { Parcel, ParcelEvent } from '@/lib/models';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      parcelId,
      status,
      locationCode,
      agentId,
      proofCid,
      proofImageUrl,
      txHash,
    } = req.body;

    if (!parcelId || status === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    await connectDB();
    
    const parcel = await Parcel.findOne({ parcelId: parseInt(parcelId) });
    
    if (!parcel) {
      return res.status(404).json({ error: 'Parcel not found' });
    }

    // Create event
    const event = new ParcelEvent({
      parcelId: parseInt(parcelId),
      status,
      timestamp: new Date(),
      locationCode,
      agentId: agentId ? parseInt(agentId) : null,
      proofCid,
      proofImageUrl,
      txHash,
    });

    await event.save();

    // Update parcel status
    parcel.status = status;
    if (status === 'Delivered') {
      parcel.actualDelivery = new Date();
    }
    parcel.updatedAt = new Date();
    await parcel.save();

    res.status(201).json({ success: true, event });
  } catch (error: any) {
    console.error('Error creating parcel event:', error);
    res.status(500).json({ error: error.message || 'Failed to create event' });
  }
}

