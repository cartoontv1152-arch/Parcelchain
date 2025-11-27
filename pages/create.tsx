import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { parseEther } from 'viem';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Package, MapPin, DollarSign, FileText, Loader2, Copy } from 'lucide-react';
import { CONTRACT_ADDRESSES, ParcelManagerABI } from '@/lib/contracts';
import { hashString, generateParcelId } from '@/lib/utils';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/router';
import QRCode from 'qrcode.react';

export default function CreateParcel() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const [formData, setFormData] = useState({
    sender: '',
    receiver: '',
    senderAddress: '',
    receiverAddress: '',
    contents: '',
    value: '',
    companyId: '',
    imageUrl: '',
  });
  const [qrCode, setQrCode] = useState('');
  const [parcelId, setParcelId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);
  const [pendingFormData, setPendingFormData] = useState<any>(null);

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, data: receipt } = useWaitForTransactionReceipt({
    hash: (hash || txHash) || undefined,
  });

  // Set txHash when hash is available
  useEffect(() => {
    if (hash) {
      setTxHash(hash);
      toast.loading('Transaction submitted. Waiting for confirmation...', { id: 'create-parcel' });
    }
  }, [hash]);

  // Show confirmation message
  useEffect(() => {
    if (isConfirming) {
      toast.loading('Transaction confirming...', { id: 'create-parcel' });
    }
  }, [isConfirming]);

  // Get parcel ID from blockchain after transaction
  const { data: userParcels } = useReadContract(
    address && isConnected && CONTRACT_ADDRESSES.ParcelManager
      ? {
          address: CONTRACT_ADDRESSES.ParcelManager as `0x${string}`,
          abi: ParcelManagerABI,
          functionName: 'getUserParcels',
          args: [address],
          query: {
            refetchInterval: isSuccess ? 2000 : false,
          },
        }
      : undefined
  );

  // Save to DB after transaction is confirmed
  useEffect(() => {
    const saveToDatabase = async () => {
      if (isSuccess && receipt && userParcels && Array.isArray(userParcels) && userParcels.length > 0 && pendingFormData) {
        try {
          toast.loading('Saving to database...', { id: 'save-parcel' });
          
          // Get the latest parcel ID (last one in the array)
          const latestParcelId = Number(userParcels[userParcels.length - 1]);
          
          // Save to database
          await axios.post('/api/parcels/create', {
            parcelId: latestParcelId,
            sender: address?.toLowerCase(),
            receiver: pendingFormData.receiver,
            senderAddress: pendingFormData.senderAddress,
            receiverAddress: pendingFormData.receiverAddress,
            contents: pendingFormData.contents,
            value: parseFloat(pendingFormData.value),
            companyId: parseInt(pendingFormData.companyId),
            qrCode: `PC-${latestParcelId}`,
          });

          setParcelId(latestParcelId);
          setQrCode(`PC-${latestParcelId}`);
          setPendingFormData(null);
          setLoading(false);
          setTxHash(null);
          
          toast.success(`Parcel PC-${latestParcelId} created successfully!`, { id: 'save-parcel' });
          
          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            router.push('/dashboard');
          }, 2000);
        } catch (error: any) {
          console.error('Error saving to database:', error);
          toast.error('Parcel created on blockchain but failed to save to database: ' + error.message, { id: 'save-parcel' });
          setLoading(false);
        }
      }
    };

    if (isSuccess) {
      saveToDatabase();
    }
  }, [isSuccess, receipt, userParcels, address, pendingFormData, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected || !address) {
      toast.error('Please connect your wallet');
      return;
    }

    setLoading(true);
    setParcelId(null);
    setQrCode('');
    
    try {
      const senderHash = hashString(`${formData.sender}-${formData.senderAddress}`);
      const receiverHash = hashString(`${formData.receiver}-${formData.receiverAddress}`);
      const metadataHash = hashString(JSON.stringify({
        contents: formData.contents,
        value: formData.value,
        imageUrl: formData.imageUrl,
      }));

      // Get contract address
      const parcelManagerAddress = CONTRACT_ADDRESSES.ParcelManager;
      if (!parcelManagerAddress) {
        toast.error('Contract address not configured. Please deploy contracts first.');
        setLoading(false);
        return;
      }

      // Store form data for later use
      setPendingFormData({ ...formData });

      toast.loading('Creating parcel on blockchain...', { id: 'create-parcel' });

      // Create parcel on blockchain
      writeContract({
        address: parcelManagerAddress as `0x${string}`,
        abi: ParcelManagerABI,
        functionName: 'createParcel',
        args: [
          BigInt(formData.companyId),
          senderHash,
          receiverHash,
          metadataHash,
        ],
      });
    } catch (error: any) {
      console.error('Error creating parcel:', error);
      toast.error('Failed to create parcel: ' + (error.message || 'Unknown error'), { id: 'create-parcel' });
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-gray-600">Please connect your wallet to create a parcel.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center gradient-text">Create New Parcel</h1>

        {parcelId ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
            <div className="mb-6">
              <Package className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Parcel Created Successfully!</h2>
              <p className="text-gray-600 dark:text-gray-400">Parcel ID: PC-{parcelId}</p>
            </div>
            <div className="flex justify-center mb-6">
              <div className="bg-white p-4 rounded-lg">
                <QRCode value={qrCode} size={200} />
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-4">Scan this QR code to track your parcel</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(qrCode);
                  toast.success('Parcel ID copied!');
                }}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center space-x-2"
              >
                <Copy className="h-4 w-4" />
                <span>Copy ID</span>
              </button>
              <button
                onClick={() => router.push(`/parcel/${parcelId}`)}
                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                View Parcel
              </button>
              <button
                onClick={() => {
                  setParcelId(null);
                  setQrCode('');
                  setFormData({
                    sender: '',
                    receiver: '',
                    senderAddress: '',
                    receiverAddress: '',
                    contents: '',
                    value: '',
                    companyId: '',
                    imageUrl: '',
                  });
                }}
                className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                Create Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center space-x-2">
                  <MapPin className="h-4 w-4" />
                  <span>Sender Name</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.sender}
                  onChange={(e) => setFormData({ ...formData, sender: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Sender Address</label>
                <textarea
                  required
                  value={formData.senderAddress}
                  onChange={(e) => setFormData({ ...formData, senderAddress: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Receiver Name</label>
                <input
                  type="text"
                  required
                  value={formData.receiver}
                  onChange={(e) => setFormData({ ...formData, receiver: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Receiver Address</label>
                <textarea
                  required
                  value={formData.receiverAddress}
                  onChange={(e) => setFormData({ ...formData, receiverAddress: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center space-x-2">
                  <FileText className="h-4 w-4" />
                  <span>Contents</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.contents}
                  onChange={(e) => setFormData({ ...formData, contents: e.target.value })}
                  placeholder="e.g., Laptop, Documents, Clothes"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center space-x-2">
                  <DollarSign className="h-4 w-4" />
                  <span>Approximate Value (USD)</span>
                </label>
                <input
                  type="number"
                  required
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Company ID</label>
                <input
                  type="number"
                  required
                  value={formData.companyId}
                  onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
                  placeholder="Enter the courier company ID"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Proof Image URL (Optional)</label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://example.com/image.jpg or ipfs://..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600"
                />
                <p className="text-xs text-gray-500 mt-1">Enter a URL to an image (not a file upload)</p>
              </div>

              <button
                type="submit"
                disabled={loading || isPending || isConfirming}
                className="w-full py-4 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {(loading || isPending || isConfirming) && <Loader2 className="h-5 w-5 animate-spin" />}
                <span>
                  {isPending ? 'Confirming...' : isConfirming ? 'Processing...' : 'Create Parcel'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
}

