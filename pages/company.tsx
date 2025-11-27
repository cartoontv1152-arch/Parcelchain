import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Building2, Users, Package, Plus, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { CONTRACT_ADDRESSES, CompanyRegistryABI, AgentRegistryABI, ParcelManagerABI } from '@/lib/contracts';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function CompanyDashboard() {
  const { address, isConnected } = useAccount();
  const [company, setCompany] = useState<any>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [parcels, setParcels] = useState<any[]>([]);
  const [showRegister, setShowRegister] = useState(false);
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);
  const [pendingFormData, setPendingFormData] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    country: '',
    email: '',
  });
  const [agentData, setAgentData] = useState({
    name: '',
    wallet: '',
    role: 'pickup',
  });

  const { writeContract: registerCompany, data: companyHash, isPending: isRegistering } = useWriteContract();
  const { writeContract: registerAgent } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: (companyHash || txHash) || undefined,
  });

  // Set txHash when hash is available
  useEffect(() => {
    if (companyHash) {
      setTxHash(companyHash);
      toast.loading('Transaction submitted. Waiting for confirmation...', { id: 'register-company' });
    }
  }, [companyHash]);

  // Show confirmation message
  useEffect(() => {
    if (isConfirming) {
      toast.loading('Transaction confirming...', { id: 'register-company' });
    }
  }, [isConfirming]);

  // Get company ID from wallet
  const { data: companyId } = useReadContract(
    address && isConnected && CONTRACT_ADDRESSES.CompanyRegistry
      ? {
          address: CONTRACT_ADDRESSES.CompanyRegistry as `0x${string}`,
          abi: CompanyRegistryABI,
          functionName: 'walletToCompanyId',
          args: [address],
        }
      : undefined
  );

  useEffect(() => {
    if (isConnected && address) {
      fetchCompanyData();
    }
  }, [isConnected, address, companyId]);

  const fetchCompanyData = async () => {
    try {
      // Fetch company by wallet address
      const response = await axios.get(`/api/companies/wallet/${address}`);
      if (response.data.company) {
        setCompany(response.data.company);
      }
    } catch (error) {
      // Company not found, that's okay
      console.log('Company not registered yet');
    }
  };

  // Save company to DB after transaction
  useEffect(() => {
    const saveToDatabase = async () => {
      if (isSuccess && companyId && Number(companyId) > 0 && pendingFormData) {
        try {
          toast.loading('Saving company to database...', { id: 'save-company' });
          
          await axios.post('/api/companies/register', {
            companyId: Number(companyId),
            name: pendingFormData.name,
            wallet: address?.toLowerCase(),
            country: pendingFormData.country,
            email: pendingFormData.email,
            metadataHash: `ipfs://${Buffer.from(JSON.stringify(pendingFormData)).toString('base64')}`,
          });

          // Refresh company data
          await fetchCompanyData();
          setShowRegister(false);
          setFormData({ name: '', country: '', email: '' });
          setPendingFormData(null);
          setLoading(false);
          setTxHash(null);
          
          toast.success(`Company "${pendingFormData.name}" registered successfully!`, { id: 'save-company' });
        } catch (error: any) {
          console.error('Error saving company to database:', error);
          toast.error('Company registered on blockchain but failed to save to database', { id: 'save-company' });
          setLoading(false);
        }
      }
    };

    if (isSuccess) {
      saveToDatabase();
    }
  }, [isSuccess, companyId, address, pendingFormData]);

  const handleRegisterCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) {
      toast.error('Please connect your wallet');
      return;
    }

    setLoading(true);
    try {
      const companyRegistryAddress = CONTRACT_ADDRESSES.CompanyRegistry;
      if (!companyRegistryAddress) {
        toast.error('Contract address not configured. Please deploy contracts first.');
        setLoading(false);
        return;
      }

      const metadataHash = `ipfs://${Buffer.from(JSON.stringify(formData)).toString('base64')}`;
      
      // Store form data for later use
      setPendingFormData({ ...formData });
      
      toast.loading('Registering company on blockchain...', { id: 'register-company' });
      
      registerCompany({
        address: companyRegistryAddress as `0x${string}`,
        abi: CompanyRegistryABI,
        functionName: 'registerCompany',
        args: [address, metadataHash],
      });
    } catch (error: any) {
      console.error('Error registering company:', error);
      toast.error('Failed to register company: ' + (error.message || 'Unknown error'), { id: 'register-company' });
      setLoading(false);
    }
  };

  const handleAddAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company) return;

    try {
      const agentRegistryAddress = CONTRACT_ADDRESSES.AgentRegistry;
      if (!agentRegistryAddress) {
        alert('Contract address not configured. Please deploy contracts first.');
        return;
      }

      registerAgent({
        address: agentRegistryAddress as `0x${string}`,
        abi: AgentRegistryABI,
        functionName: 'registerAgent',
        args: [BigInt(company.companyId), agentData.wallet as `0x${string}`, agentData.role],
      });

      setShowAddAgent(false);
      setAgentData({ name: '', wallet: '', role: 'pickup' });
    } catch (error) {
      console.error('Error adding agent:', error);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-gray-600">Please connect your wallet to access company dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold gradient-text">Company Dashboard</h1>
          {!company && (
            <button
              onClick={() => setShowRegister(true)}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center space-x-2"
            >
              <Plus className="h-5 w-5" />
              <span>Register Company</span>
            </button>
          )}
        </div>

        {showRegister && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6">Register Your Company</h2>
            <form onSubmit={handleRegisterCompany} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Company Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Country</label>
                <input
                  type="text"
                  required
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={loading || isRegistering || isConfirming}
                  className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center space-x-2"
                >
                  {(loading || isRegistering || isConfirming) && <Loader2 className="h-5 w-5 animate-spin" />}
                  <span>
                    {isRegistering ? 'Confirming...' : isConfirming ? 'Processing...' : 'Register'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRegister(false)}
                  className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {company && (
          <>
            {/* Company Info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-primary-100 dark:bg-primary-900 rounded-xl">
                    <Building2 className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{company.name}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{company.country}</p>
                  </div>
                </div>
                {company.isVerified ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Verified</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-yellow-600">
                    <XCircle className="h-5 w-5" />
                    <span className="font-medium">Pending Verification</span>
                  </div>
                )}
              </div>
            </div>

            {/* Agents Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                  <Users className="h-6 w-6" />
                  <span>Agents</span>
                </h2>
                <button
                  onClick={() => setShowAddAgent(true)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Agent</span>
                </button>
              </div>

              {showAddAgent && (
                <form onSubmit={handleAddAgent} className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Agent Name</label>
                    <input
                      type="text"
                      required
                      value={agentData.name}
                      onChange={(e) => setAgentData({ ...agentData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-600 dark:border-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Agent Wallet</label>
                    <input
                      type="text"
                      required
                      value={agentData.wallet}
                      onChange={(e) => setAgentData({ ...agentData, wallet: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-600 dark:border-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Role</label>
                    <select
                      value={agentData.role}
                      onChange={(e) => setAgentData({ ...agentData, role: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg dark:bg-gray-600 dark:border-gray-500"
                    >
                      <option value="pickup">Pickup</option>
                      <option value="hub">Hub</option>
                      <option value="last-mile">Last Mile</option>
                    </select>
                  </div>
                  <div className="flex space-x-4">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    >
                      Add Agent
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddAgent(false)}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid md:grid-cols-3 gap-4">
                {agents.map((agent) => (
                  <div key={agent.agentId} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <p className="font-semibold text-gray-900 dark:text-white">{agent.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{agent.role}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">{agent.wallet}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Parcels Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white flex items-center space-x-2">
                <Package className="h-6 w-6" />
                <span>Company Parcels</span>
              </h2>
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                {parcels.length === 0 ? 'No parcels yet' : `${parcels.length} parcels`}
              </div>
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}

