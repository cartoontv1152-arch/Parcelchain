// Load contract addresses from deployment file
let contractAddresses: {
  CompanyRegistry: string;
  AgentRegistry: string;
  ParcelManager: string;
} | null = null;

export function loadContractAddresses() {
  if (contractAddresses) {
    return contractAddresses;
  }

  try {
    // Try to load from contracts-addresses.json (created after deployment)
    const fs = require('fs');
    const path = require('path');
    const addressesPath = path.join(process.cwd(), 'contracts-addresses.json');
    
    if (fs.existsSync(addressesPath)) {
      const addresses = JSON.parse(fs.readFileSync(addressesPath, 'utf8'));
      contractAddresses = {
        CompanyRegistry: addresses.CompanyRegistry || '',
        AgentRegistry: addresses.AgentRegistry || '',
        ParcelManager: addresses.ParcelManager || '',
      };
      return contractAddresses;
    }
  } catch (error) {
    console.warn('Could not load contract addresses from file:', error);
  }

  // Fallback to environment variables
  contractAddresses = {
    CompanyRegistry: process.env.NEXT_PUBLIC_COMPANY_REGISTRY_ADDRESS || '',
    AgentRegistry: process.env.NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS || '',
    ParcelManager: process.env.NEXT_PUBLIC_PARCEL_MANAGER_ADDRESS || '',
  };

  return contractAddresses;
}

// For client-side usage
export function getContractAddresses() {
  if (typeof window === 'undefined') {
    // Server-side: use environment variables
    return {
      CompanyRegistry: process.env.NEXT_PUBLIC_COMPANY_REGISTRY_ADDRESS || '',
      AgentRegistry: process.env.NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS || '',
      ParcelManager: process.env.NEXT_PUBLIC_PARCEL_MANAGER_ADDRESS || '',
    };
  }

  // Client-side: use environment variables (set at build time)
  return {
    CompanyRegistry: process.env.NEXT_PUBLIC_COMPANY_REGISTRY_ADDRESS || '',
    AgentRegistry: process.env.NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS || '',
    ParcelManager: process.env.NEXT_PUBLIC_PARCEL_MANAGER_ADDRESS || '',
  };
}

