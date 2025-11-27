# Quick Setup Guide

Follow these steps to get ParcelChain up and running quickly.

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] MongoDB installed and running
- [ ] MetaMask or compatible wallet
- [ ] Alchemy account
- [ ] PolygonScan account

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Get Your API Keys

### Alchemy RPC URL
1. Go to https://www.alchemy.com/
2. Sign up/Login
3. Create new app → Polygon → Amoy
4. Copy HTTP URL

### PolygonScan API Key
1. Go to https://polygonscan.com/
2. Sign up/Login
3. API-KEYs → Create new
4. Copy API key

### Get Testnet MATIC
1. Go to https://faucet.polygon.technology/
2. Select Amoy network
3. Enter wallet address
4. Request tokens

## Step 3: Configure Environment

1. Copy `.env.example` to `.env`
2. Fill in all values:
   ```env
   ALCHEMY_POLYGON_AMOY_URL=your_alchemy_url
   PRIVATE_KEY=your_private_key
   MONGODB_URI=mongodb://localhost:27017/parcelchain
   POLYGONSCAN_API_KEY=your_polygonscan_key
   ```

## Step 4: Start MongoDB

```bash
# Windows
mongod

# macOS/Linux
sudo systemctl start mongod
```

## Step 5: Deploy Contracts

```bash
# Compile
npm run compile

# Deploy
npm run deploy
```

After deployment, update `.env` with contract addresses from `contracts-addresses.json`.

## Step 6: Run Application

```bash
npm run dev
```

Visit http://localhost:3000

## Step 7: Configure MetaMask

Add Polygon Amoy network:
- Network Name: Polygon Amoy
- RPC URL: Your Alchemy URL
- Chain ID: 80002
- Currency: MATIC
- Explorer: https://amoy.polygonscan.com/

## Testing

1. Connect wallet
2. Register a company
3. Create a parcel
4. Track the parcel
5. Update status via scanner

## Troubleshooting
 
**Contract deployment fails?**
- Check you have testnet MATIC
- Verify private key is correct
- Check RPC URL

**Wallet not connecting?**
- Ensure you're on Polygon Amoy network
- Check network configuration

---

That's it! You're ready to use ParcelChain. 🚀

