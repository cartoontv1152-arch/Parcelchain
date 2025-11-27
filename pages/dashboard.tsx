import { useState, useEffect, useMemo } from 'react';
import { useAccount, useReadContract } from 'wagmi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ParcelCard from '@/components/ParcelCard';
import { Package, TrendingUp, Clock, CheckCircle, Search, Filter, Download, Share2 } from 'lucide-react';
import { CONTRACT_ADDRESSES, ParcelManagerABI } from '@/lib/contracts';
import axios from 'axios';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const [parcels, setParcels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [stats, setStats] = useState({
    total: 0,
    inTransit: 0,
    delivered: 0,
    pending: 0,
  });

  const parcelManagerAddress = CONTRACT_ADDRESSES.ParcelManager;
  
  const { data: parcelIds } = useReadContract({
    address: parcelManagerAddress ? (parcelManagerAddress as `0x${string}`) : undefined,
    abi: ParcelManagerABI,
    functionName: 'getUserParcels',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && isConnected && !!parcelManagerAddress,
    },
  });

  useEffect(() => {
    if (isConnected && address) {
      fetchParcels();
    }
  }, [isConnected, address]);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    if (!isConnected || !address) return;

    const interval = setInterval(() => {
      fetchParcels();
    }, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval);
  }, [isConnected, address]);

  // Refresh when page becomes visible (user comes back to tab)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isConnected && address) {
        fetchParcels();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isConnected, address]);

  const fetchParcels = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      // Fetch parcels from database by wallet address
      const response = await axios.get(`/api/parcels/user/${address}`);
      const parcelData = response.data.parcels || [];
      
      const sortedData = parcelData.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setParcels(sortedData);
      
      // Calculate stats
      setStats({
        total: parcelData.length,
        inTransit: parcelData.filter((p: any) => ['In Transit', 'Arrived Hub', 'Left Hub', 'Out for Delivery'].includes(p.status)).length,
        delivered: parcelData.filter((p: any) => p.status === 'Delivered').length,
        pending: parcelData.filter((p: any) => p.status === 'Created' || p.status === 'Picked Up').length,
      });
    } catch (error: any) {
      console.error('Error fetching parcels:', error);
      toast.error('Failed to load parcels. Please try again.');
      // If API doesn't exist yet, try fetching by IDs
      if (parcelIds && Array.isArray(parcelIds) && parcelIds.length > 0) {
        const parcelData = [];
        for (const id of parcelIds) {
          try {
            const response = await axios.get(`/api/parcels/${id.toString()}`);
            if (response.data.parcel && response.data.parcel.sender?.toLowerCase() === address?.toLowerCase()) {
              parcelData.push(response.data.parcel);
            }
          } catch (err) {
            console.error(`Error fetching parcel ${id}:`, err);
          }
        }
        setParcels(parcelData);
        setStats({
          total: parcelData.length,
          inTransit: parcelData.filter((p: any) => ['In Transit', 'Arrived Hub', 'Left Hub', 'Out for Delivery'].includes(p.status)).length,
          delivered: parcelData.filter((p: any) => p.status === 'Delivered').length,
          pending: parcelData.filter((p: any) => p.status === 'Created' || p.status === 'Picked Up').length,
        });
      } else {
        setParcels([]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Filter and search parcels
  const filteredParcels = useMemo(() => {
    let filtered = parcels;

    // Apply status filter
    if (statusFilter !== 'all') {
      if (statusFilter === 'inTransit') {
        filtered = filtered.filter((p: any) => ['In Transit', 'Arrived Hub', 'Left Hub', 'Out for Delivery'].includes(p.status));
      } else {
        filtered = filtered.filter((p: any) => p.status === statusFilter);
      }
    }

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((p: any) =>
        p.parcelId?.toString().includes(query) ||
        p.receiver?.toLowerCase().includes(query) ||
        p.receiverAddress?.toLowerCase().includes(query) ||
        p.contents?.toLowerCase().includes(query) ||
        p.qrCode?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [parcels, statusFilter, searchQuery]);

  // Export parcels to CSV
  const exportToCSV = () => {
    const headers = ['Parcel ID', 'Receiver', 'Status', 'Contents', 'Value', 'Created At'];
    const rows = filteredParcels.map((p: any) => [
      `PC-${p.parcelId}`,
      p.receiver || '',
      p.status || '',
      p.contents || '',
      `$${p.value || 0}`,
      new Date(p.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `parcels-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Parcels exported successfully!');
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-gray-600">Please connect your wallet to view your dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 gradient-text">Your Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Total Parcels</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stats.total}</p>
              </div>
              <Package className="h-12 w-12 text-primary-500 opacity-50" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">In Transit</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stats.inTransit}</p>
              </div>
              <TrendingUp className="h-12 w-12 text-blue-500 opacity-50" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Delivered</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stats.delivered}</p>
              </div>
              <CheckCircle className="h-12 w-12 text-green-500 opacity-50" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Pending</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stats.pending}</p>
              </div>
              <Clock className="h-12 w-12 text-yellow-500 opacity-50" />
            </div>
          </div>
        </div>

        {/* Parcels List */}
        <div>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Parcels</h2>
            <div className="flex flex-wrap items-center gap-2">
              {/* Search */}
              <div className="relative flex-1 md:flex-initial min-w-[200px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search parcels..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="Created">Created</option>
                <option value="Picked Up">Picked Up</option>
                <option value="inTransit">In Transit</option>
                <option value="Out for Delivery">Out for Delivery</option>
                <option value="Delivered">Delivered</option>
              </select>

              {/* Export Button */}
              {filteredParcels.length > 0 && (
                <button
                  onClick={exportToCSV}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2 text-sm"
                  title="Export to CSV"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden md:inline">Export</span>
                </button>
              )}

              {/* Refresh Button */}
              <button
                onClick={() => fetchParcels()}
                disabled={loading}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center space-x-2 text-sm"
              >
                {loading ? (
                  <>
                    <Clock className="h-4 w-4 animate-spin" />
                    <span className="hidden md:inline">Refreshing...</span>
                  </>
                ) : (
                  <>
                    <Package className="h-4 w-4" />
                    <span className="hidden md:inline">Refresh</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Count */}
          {!loading && (
            <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Showing {filteredParcels.length} of {parcels.length} parcels
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading parcels...</p>
            </div>
          ) : filteredParcels.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredParcels.map((parcel) => (
                <ParcelCard key={parcel.parcelId} parcel={parcel} />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                {searchQuery || statusFilter !== 'all' ? 'No parcels match your filters' : 'No parcels found'}
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
                {searchQuery || statusFilter !== 'all' 
                  ? 'Try adjusting your search or filters' 
                  : 'Create your first parcel to get started'}
              </p>
              {(searchQuery || statusFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

