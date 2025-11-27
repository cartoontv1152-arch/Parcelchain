import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '../../mongodb';
import { Parcel } from '@/lib/models';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { address } = req.query;

    if (!address || typeof address !== 'string') {
      return res.status(400).json({ error: 'Invalid address' });
    }

    await connectDB();
    
    const parcels = await Parcel.find({ sender: address.toLowerCase() })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, parcels });
  } catch (error: any) {
    console.error('Error fetching user parcels:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch parcels' });
  }
}


