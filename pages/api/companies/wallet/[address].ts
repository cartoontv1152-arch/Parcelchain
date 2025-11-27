import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '../../mongodb';
import { Company } from '@/lib/models';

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
    
    const company = await Company.findOne({ wallet: address.toLowerCase() });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.status(200).json({ success: true, company });
  } catch (error: any) {
    console.error('Error fetching company:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch company' });
  }
}


