import { useState, useEffect } from 'react';
import { useAccount, useWriteContract } from 'wagmi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { QrCode, Camera, Package, MapPin, CheckCircle, Loader2 } from 'lucide-react';
import { CONTRACT_ADDRESSES, ParcelManagerABI } from '@/lib/contracts';
import axios from 'axios';
import { getStatusLabel } from '@/lib/utils';

export default function Scanner() {
  const { address, isConnected } = useAccount();
  const [scannedId, setScannedId] = useState('');
  const [parcel, setParcel] = useState<any>(null);
  const [selectedStatus, setSelectedStatus] = useState('1'); // Picked Up
  const [locationCode, setLocationCode] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState('');
  const [agentId, setAgentId] = useState('');
  const [loading, setLoading] = useState(false);

  const { writeContract } = useWriteContract();

  const handleScan = async () => {
    if (!scannedId.trim()) return;

    setLoading(true);
    try {
      const response = await axios.get(`/api/parcels/${scannedId.replace('PC-', '')}`);
      setParcel(response.data.parcel);
    } catch (error) {
      alert('Parcel not found');
      setParcel(null);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!parcel || !address) return;

    setLoading(true);
    try {
      const statusMap: { [key: string]: number } = {
        '0': 0, // Created
        '1': 1, // Picked Up
        '2': 2, // In Transit
        '3': 3, // Arrived Hub
        '4': 4, // Left Hub
        '5': 5, // Out for Delivery
        '6': 6, // Delivered
        '7': 7, // Failed Attempt
      };

      const parcelManagerAddress = CONTRACT_ADDRESSES.ParcelManager;
      if (!parcelManagerAddress) {
        alert('Contract address not configured. Please deploy contracts first.');
        setLoading(false);
        return;
      }

      const locationCodeBytes = locationCode ? 
        ('0x' + locationCode.padEnd(64, '0').slice(0, 64)) as `0x${string}` :
        '0x0000000000000000000000000000000000000000000000000000000000000000' as `0x${string}`;

      writeContract({
        address: parcelManagerAddress as `0x${string}`,
        abi: ParcelManagerABI,
        functionName: 'addParcelEvent',
        args: [
          BigInt(parcel.parcelId),
          statusMap[selectedStatus] as any,
          locationCodeBytes,
          proofImageUrl || '',
          agentId ? BigInt(agentId) : BigInt(0),
        ],
      });

      // Also update in database
      await axios.post('/api/parcels/event', {
        parcelId: parcel.parcelId,
        status: getStatusLabel(parseInt(selectedStatus)),
        locationCode,
        agentId: agentId ? parseInt(agentId) : null,
        proofImageUrl,
      });

      alert('Status updated successfully!');
      setParcel(null);
      setScannedId('');
    } catch (error: any) {
      console.error('Error updating status:', error);
      alert('Failed to update status: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-gray-600">Please connect your wallet to use the scanner.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center gradient-text">Parcel Scanner</h1>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
              <QrCode className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div className="flex-1">
              <input
                type="text"
                value={scannedId}
                onChange={(e) => setScannedId(e.target.value)}
                placeholder="Enter or scan Parcel ID (e.g., PC-123456)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <button
              onClick={handleScan}
              disabled={loading || !scannedId.trim()}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center space-x-2"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
              <span>Scan</span>
            </button>
          </div>
        </div>

        {parcel && (
          <div className="space-y-6">
            {/* Parcel Info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="p-4 bg-primary-100 dark:bg-primary-900 rounded-xl">
                  <Package className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Parcel #{parcel.parcelId}
                  </h2>
                  <p className="text-gray-500 dark:text-gray-400">Current Status: {parcel.status}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Receiver</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{parcel.receiver}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Contents</p>
                  <p className="font-semibold text-gray-900 dark:text-white">{parcel.contents}</p>
                </div>
              </div>
            </div>

            {/* Update Status Form */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Update Status</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">New Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                  >
                    <option value="1">Picked Up</option>
                    <option value="2">In Transit</option>
                    <option value="3">Arrived Hub</option>
                    <option value="4">Left Hub</option>
                    <option value="5">Out for Delivery</option>
                    <option value="6">Delivered</option>
                    <option value="7">Failed Attempt</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>Location Code</span>
                  </label>
                  <input
                    type="text"
                    value={locationCode}
                    onChange={(e) => setLocationCode(e.target.value)}
                    placeholder="e.g., MUM_HUB_01"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Agent ID (Optional)</label>
                  <input
                    type="number"
                    value={agentId}
                    onChange={(e) => setAgentId(e.target.value)}
                    placeholder="Agent ID"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Proof Image URL (Optional)</label>
                  <input
                    type="url"
                    value={proofImageUrl}
                    onChange={(e) => setProofImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter image URL, not file upload</p>
                </div>

                <button
                  onClick={handleUpdateStatus}
                  disabled={loading}
                  className="w-full py-4 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle className="h-5 w-5" />}
                  <span>Update Status</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

