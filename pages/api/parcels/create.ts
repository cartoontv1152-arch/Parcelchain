import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '../mongodb';
import { Parcel } from '@/lib/models';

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
      sender,
      receiver,
      senderAddress,
      receiverAddress,
      contents,
      value,
      companyId,
      qrCode,
      estimatedDelivery,
    } = req.body;

    if (!parcelId || !sender || !receiver || !companyId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    await connectDB();
    
    // Check if parcel already exists
    const existingParcel = await Parcel.findOne({ parcelId });
    if (existingParcel) {
      return res.status(200).json({ success: true, parcel: existingParcel });
    }

    const parcel = new Parcel({
      parcelId,
      sender: sender.toLowerCase(),
      receiver,
      senderAddress,
      receiverAddress,
      contents,
      value,
      companyId,
      status: 'Created',
      qrCode,
      estimatedDelivery: estimatedDelivery ? new Date(estimatedDelivery) : null,
    });

    await parcel.save();

    res.status(201).json({ success: true, parcel });
  } catch (error: any) {
    console.error('Error creating parcel:', error);
    res.status(500).json({ error: error.message || 'Failed to create parcel' });
  }
}

