import { Address } from 'viem';

// Contract ABIs
export const CompanyRegistryABI = [
  {
    inputs: [
      { internalType: 'address', name: '_companyWallet', type: 'address' },
      { internalType: 'string', name: '_metadataHash', type: 'string' },
    ],
    name: 'registerCompany',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: '_companyId', type: 'uint256' }],
    name: 'getCompany',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'companyId', type: 'uint256' },
          { internalType: 'address', name: 'companyWallet', type: 'address' },
          { internalType: 'string', name: 'metadataHash', type: 'string' },
          { internalType: 'bool', name: 'isVerified', type: 'bool' },
          { internalType: 'uint256', name: 'registeredAt', type: 'uint256' },
        ],
        internalType: 'struct CompanyRegistry.Company',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: '_companyId', type: 'uint256' }],
    name: 'isCompanyVerified',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: '', type: 'address' }],
    name: 'walletToCompanyId',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export const AgentRegistryABI = [
  {
    inputs: [
      { internalType: 'uint256', name: '_companyId', type: 'uint256' },
      { internalType: 'address', name: '_agentWallet', type: 'address' },
      { internalType: 'string', name: '_role', type: 'string' },
    ],
    name: 'registerAgent',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: '_agentId', type: 'uint256' }],
    name: 'getAgent',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'agentId', type: 'uint256' },
          { internalType: 'uint256', name: 'companyId', type: 'uint256' },
          { internalType: 'address', name: 'agentWallet', type: 'address' },
          { internalType: 'string', name: 'role', type: 'string' },
          { internalType: 'bool', name: 'isActive', type: 'bool' },
          { internalType: 'uint256', name: 'registeredAt', type: 'uint256' },
        ],
        internalType: 'struct AgentRegistry.Agent',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export const ParcelManagerABI = [
  {
    inputs: [
      { internalType: 'uint256', name: '_companyId', type: 'uint256' },
      { internalType: 'bytes32', name: '_senderHash', type: 'bytes32' },
      { internalType: 'bytes32', name: '_receiverHash', type: 'bytes32' },
      { internalType: 'string', name: '_metadataHash', type: 'string' },
    ],
    name: 'createParcel',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'uint256', name: '_parcelId', type: 'uint256' },
      { internalType: 'uint8', name: '_status', type: 'uint8' },
      { internalType: 'bytes32', name: '_locationCode', type: 'bytes32' },
      { internalType: 'string', name: '_proofCid', type: 'string' },
      { internalType: 'uint256', name: '_agentId', type: 'uint256' },
    ],
    name: 'addParcelEvent',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: '_parcelId', type: 'uint256' }],
    name: 'getParcel',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'parcelId', type: 'uint256' },
          { internalType: 'address', name: 'sender', type: 'address' },
          { internalType: 'uint256', name: 'companyId', type: 'uint256' },
          { internalType: 'bytes32', name: 'senderHash', type: 'bytes32' },
          { internalType: 'bytes32', name: 'receiverHash', type: 'bytes32' },
          { internalType: 'string', name: 'metadataHash', type: 'string' },
          { internalType: 'uint8', name: 'currentStatus', type: 'uint8' },
          { internalType: 'uint256', name: 'createdAt', type: 'uint256' },
          { internalType: 'uint256', name: 'eventsCount', type: 'uint256' },
        ],
        internalType: 'struct ParcelManager.Parcel',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: '_parcelId', type: 'uint256' }],
    name: 'getParcelEvents',
    outputs: [
      {
        components: [
          { internalType: 'uint256', name: 'parcelId', type: 'uint256' },
          { internalType: 'uint8', name: 'status', type: 'uint8' },
          { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
          { internalType: 'bytes32', name: 'locationCode', type: 'bytes32' },
          { internalType: 'address', name: 'agent', type: 'address' },
          { internalType: 'string', name: 'proofCid', type: 'string' },
        ],
        internalType: 'struct ParcelManager.ParcelEvent[]',
        name: '',
        type: 'tuple[]',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: '_user', type: 'address' }],
    name: 'getUserParcels',
    outputs: [{ internalType: 'uint256[]', name: '', type: 'uint256[]' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'parcelId', type: 'uint256' },
      { indexed: false, internalType: 'uint8', name: 'status', type: 'uint8' },
      { indexed: false, internalType: 'uint256', name: 'timestamp', type: 'uint256' },
      { indexed: false, internalType: 'bytes32', name: 'locationCode', type: 'bytes32' },
      { indexed: true, internalType: 'address', name: 'agent', type: 'address' },
      { indexed: false, internalType: 'string', name: 'proofCid', type: 'string' },
    ],
    name: 'ParcelEventAdded',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'parcelId', type: 'uint256' },
      { indexed: true, internalType: 'address', name: 'sender', type: 'address' },
      { indexed: true, internalType: 'uint256', name: 'companyId', type: 'uint256' },
      { indexed: false, internalType: 'bytes32', name: 'senderHash', type: 'bytes32' },
      { indexed: false, internalType: 'bytes32', name: 'receiverHash', type: 'bytes32' },
      { indexed: false, internalType: 'uint256', name: 'timestamp', type: 'uint256' },
    ],
    name: 'ParcelCreated',
    type: 'event',
  },
] as const;

import { getContractAddresses } from './load-contracts';

// Contract addresses (loaded from environment or deployment file)
export const getContractAddressesConfig = () => {
  const addresses = getContractAddresses();
  return {
    CompanyRegistry: addresses.CompanyRegistry as `0x${string}`,
    AgentRegistry: addresses.AgentRegistry as `0x${string}`,
    ParcelManager: addresses.ParcelManager as `0x${string}`,
  };
};

// For backward compatibility
export const CONTRACT_ADDRESSES = {
  get CompanyRegistry() {
    return getContractAddresses().CompanyRegistry || '';
  },
  get AgentRegistry() {
    return getContractAddresses().AgentRegistry || '';
  },
  get ParcelManager() {
    return getContractAddresses().ParcelManager || '';
  },
};

