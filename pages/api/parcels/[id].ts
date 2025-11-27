import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '../mongodb';
import { Parcel, ParcelEvent } from '@/lib/models';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      await connectDB();
      
      const parcel = await Parcel.findOne({ parcelId: parseInt(id as string) });
      
      if (!parcel) {
        return res.status(404).json({ error: 'Parcel not found' });
      }

      const events = await ParcelEvent.find({ parcelId: parseInt(id as string) })
        .sort({ timestamp: 1 });

      res.status(200).json({ parcel, events });
    } catch (error: any) {
      console.error('Error fetching parcel:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch parcel' });
    }
  } else if (req.method === 'PUT') {
    try {
      await connectDB();
      
      const parcel = await Parcel.findOneAndUpdate(
        { parcelId: parseInt(id as string) },
        { ...req.body, updatedAt: new Date() },
        { new: true }
      );

      if (!parcel) {
        return res.status(404).json({ error: 'Parcel not found' });
      }

      res.status(200).json({ success: true, parcel });
    } catch (error: any) {
      console.error('Error updating parcel:', error);
      res.status(500).json({ error: error.message || 'Failed to update parcel' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

