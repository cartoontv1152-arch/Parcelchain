import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '../mongodb';
import { Company } from '@/lib/models';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { companyId, name, wallet, country, email, metadataHash } = req.body;

    if (!companyId || !name || !wallet || !country || !email) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    await connectDB();
    
    // Check if company already exists
    const existingCompany = await Company.findOne({ 
      $or: [
        { companyId },
        { wallet: wallet.toLowerCase() }
      ]
    });
    
    if (existingCompany) {
      return res.status(200).json({ success: true, company: existingCompany });
    }

    const company = new Company({
      companyId,
      name,
      wallet: wallet.toLowerCase(),
      country,
      email,
      metadataHash,
      isVerified: false,
    });

    await company.save();

    res.status(201).json({ success: true, company });
  } catch (error: any) {
    console.error('Error registering company:', error);
    res.status(500).json({ error: error.message || 'Failed to register company' });
  }
}

