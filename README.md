# ParcelChain - Blockchain Parcel Tracking System

A decentralized parcel tracking system built on Polygon  that provides immutable, transparent, and secure tracking of shipments using blockchain technology.

## 🚀 Features

- **Blockchain-Based Tracking**: Every parcel event is recorded on Polygon blockchain
- **Smart Contract Integration**: Three main contracts (CompanyRegistry, AgentRegistry, ParcelManager)
- **AI-Powered Predictions**: Delivery time estimates using historical data
- **QR Code Generation**: Unique QR codes for each parcel
- **Company Dashboard**: Full management interface for courier companies
- **Agent Management**: Register and manage delivery agents
- **Real-Time Tracking**: Live updates on parcel status
- **Image Proof Storage**: Store delivery proof images via URLs
- **Modern UI**: Beautiful, responsive design with 3D effects

✅ All contracts deployed!

Contract Addresses:
CompanyRegistry: 0xbd6a6cFCbA33F7742cC48158e2882Fc56A16eaa1

AgentRegistry: 0x6E27c538B863e13E9E544d3026cC3e9cc72B0A87

ParcelManager: 0x112651d2CabBa34a656375126A98771bca173193

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js 18+ installed
- MongoDB installed and running locally
- A wallet with Polygon Amoy testnet MATIC
- Alchemy account (for RPC URL)
- MetaMask or compatible wallet

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   cd ParcelChain
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Configure `.env` file**
   ```env
   # Alchemy Polygon Amoy RPC URL
   ALCHEMY_POLYGON_AMOY_URL=https://polygon-amoy.g.alchemy.com/v2/YOUR_API_KEY
   
   # Private key of the deployer account (with testnet MATIC)
   PRIVATE_KEY=your_private_key_here
   
   # MongoDB Connection String
   MONGODB_URI=mongodb://localhost:27017/parcelchain
   
   # Next.js
   NEXT_PUBLIC_CHAIN_ID=80002
   NEXT_PUBLIC_NETWORK_NAME=Polygon Amoy
   
   # IPFS Gateway (optional)
   NEXT_PUBLIC_IPFS_GATEWAY=https://ipfs.io/ipfs/
   
   # PolygonScan API Key (for contract verification)
   POLYGONSCAN_API_KEY=your_polygonscan_api_key
   
   # WalletConnect Project ID (optional)
   NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
   ```

## 🔧 Getting Required APIs

### 1. Alchemy RPC URL

1. Go to [Alchemy](https://www.alchemy.com/)
2. Sign up or log in
3. Create a new app
4. Select "Polygon" network
5. Select "Amoy" (testnet)
6. Copy the HTTP URL and add it to `.env` as `ALCHEMY_POLYGON_AMOY_URL`

### 2. PolygonScan API Key

1. Go to [PolygonScan](https://polygonscan.com/)
2. Sign up or log in
3. Go to API-KEYs section
4. Create a new API key
5. Copy it to `.env` as `POLYGONSCAN_API_KEY`

### 3. WalletConnect Project ID (Optional)

1. Go to [WalletConnect Cloud](https://cloud.walletconnect.com/)
2. Create a new project
3. Copy the Project ID to `.env` as `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID`

### 4. Get Testnet MATIC

1. Go to [Polygon Faucet](https://faucet.polygon.technology/)
2. Select "Amoy" network
3. Enter your wallet address
4. Request testnet MATIC

## 📦 Deploying Smart Contracts

1. **Compile contracts**
   ```bash
   npm run compile
   ```

2. **Deploy to Polygon Amoy**
   ```bash
   npm run deploy
   ```

3. **Save contract addresses**
   After deployment, the script will create `contracts-addresses.json` with all contract addresses.

4. **Update environment variables**
   Add the deployed contract addresses to your `.env`:
   ```env
   NEXT_PUBLIC_COMPANY_REGISTRY_ADDRESS=0x...
   NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS=0x...
   NEXT_PUBLIC_PARCEL_MANAGER_ADDRESS=0x...
   ```

5. **Verify contracts (optional)**
   ```bash
   npx hardhat verify --network amoy CONTRACT_ADDRESS
   ```

## 🗄️ MongoDB Setup

1. **Install MongoDB**
   - Download from [MongoDB](https://www.mongodb.com/try/download/community)
   - Or use MongoDB Atlas (cloud)

2. **Start MongoDB**
   ```bash
   # Windows
   mongod
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

3. **Create database**
   MongoDB will automatically create the `parcelchain` database when you first connect.

## 🚀 Running the Application

1. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Usage Guide

### For Users

1. **Connect Wallet**: Click "Connect Wallet" and select your wallet
2. **Create Parcel**: Fill in sender/receiver details and create a parcel
3. **Track Parcel**: Enter Parcel ID to track status
4. **View Dashboard**: See all your parcels in one place

### For Companies

1. **Register Company**: Go to Company Dashboard and register
2. **Add Agents**: Register delivery agents
3. **Scan Parcels**: Use the Scanner page to update parcel status
4. **View Analytics**: Monitor company performance

### For Agents

1. **Use Scanner**: Scan QR codes to update parcel status
2. **Update Status**: Select new status and location
3. **Add Proof**: Enter image URL for delivery proof

## 🏗️ Project Structure

```
ParcelChain/
├── contracts/          # Smart contracts
│   ├── CompanyRegistry.sol
│   ├── AgentRegistry.sol
│   └── ParcelManager.sol
├── scripts/           # Deployment scripts
│   └── deploy.js
├── pages/             # Next.js pages
│   ├── api/          # API routes
│   ├── index.tsx     # Home page
│   ├── create.tsx    # Create parcel
│   ├── track.tsx     # Track parcel
│   ├── dashboard.tsx # User dashboard
│   ├── company.tsx   # Company dashboard
│   └── scanner.tsx   # Scanner page
├── components/        # React components
├── lib/              # Utilities and helpers
├── styles/           # Global styles
└── public/           # Static files
```

## 🔐 Security Features

- **Access Control**: Only authorized wallets can update parcel status
- **Status Validation**: Smart contracts validate status transitions
- **Immutable Records**: All events are stored on blockchain
- **Proof Storage**: Delivery proofs stored via IPFS/image URLs

## 🧪 Testing

```bash
# Run Hardhat tests
npm test

# Test smart contracts
npx hardhat test
```

## 📊 Smart Contract Details

### CompanyRegistry
- Register courier companies
- Verify companies
- Store company metadata

### AgentRegistry
- Register delivery agents
- Link agents to companies
- Manage agent roles

### ParcelManager
- Create parcels
- Add tracking events
- Validate status transitions
- Emit events for indexing

## 🌐 Network Information

- **Network**: Polygon Amoy Testnet
- **Chain ID**: 80002
- **RPC URL**: Alchemy Polygon Amoy
- **Block Explorer**: [PolygonScan Amoy](https://amoy.polygonscan.com/)

## 🐛 Troubleshooting

### Contract deployment fails
- Ensure you have testnet MATIC
- Check your private key is correct
- Verify RPC URL is correct

### MongoDB connection error
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify database name is correct

### Wallet connection issues
- Ensure you're on Polygon Amoy network
- Add network manually if needed:
  - Network Name: Polygon Amoy
  - RPC URL: Your Alchemy URL
  - Chain ID: 80002
  - Currency Symbol: MATIC
  - Block Explorer: https://amoy.polygonscan.com/

## 📝 Notes

- Images are stored via URLs, not file uploads
- All data is stored in MongoDB locally
- Smart contracts store minimal data (hashes and IDs)
- IPFS can be used for image storage (via URLs)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
- Check the documentation
- Review smart contract code
- Check API endpoints
- Verify environment variables

## 🎯 Next Steps After Deployment

1. **Verify Contracts**: Verify your contracts on PolygonScan
2. **Test All Features**: Test parcel creation, tracking, and status updates
3. **Add More Companies**: Register multiple courier companies
4. **Monitor Analytics**: Use the analytics features
5. **Deploy to Production**: When ready, deploy to Polygon mainnet

---

Built with ❤️ using Next.js, Hardhat, and Polygon

