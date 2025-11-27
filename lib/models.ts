import mongoose from 'mongoose';

const ParcelSchema = new mongoose.Schema({
  parcelId: { type: Number, required: true, unique: true },
  sender: { type: String, required: true },
  receiver: { type: String, required: true },
  senderAddress: { type: String, required: true },
  receiverAddress: { type: String, required: true },
  contents: { type: String, required: true },
  value: { type: Number, required: true },
  companyId: { type: Number, required: true },
  status: { type: String, required: true },
  qrCode: { type: String },
  estimatedDelivery: { type: Date },
  actualDelivery: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const CompanySchema = new mongoose.Schema({
  companyId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  wallet: { type: String, required: true, unique: true },
  country: { type: String, required: true },
  email: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  metadataHash: { type: String },
  createdAt: { type: Date, default: Date.now },
});

const AgentSchema = new mongoose.Schema({
  agentId: { type: Number, required: true, unique: true },
  companyId: { type: Number, required: true },
  wallet: { type: String },
  name: { type: String, required: true },
  role: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const HubSchema = new mongoose.Schema({
  hubId: { type: String, required: true, unique: true },
  companyId: { type: Number, required: true },
  name: { type: String, required: true },
  location: { type: String, required: true },
  locationCode: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const ParcelEventSchema = new mongoose.Schema({
  parcelId: { type: Number, required: true },
  status: { type: String, required: true },
  timestamp: { type: Date, required: true },
  locationCode: { type: String },
  agentId: { type: Number },
  proofCid: { type: String },
  proofImageUrl: { type: String },
  txHash: { type: String },
});

const AnalyticsSchema = new mongoose.Schema({
  companyId: { type: Number, required: true },
  date: { type: Date, required: true },
  totalParcels: { type: Number, default: 0 },
  delivered: { type: Number, default: 0 },
  inTransit: { type: Number, default: 0 },
  averageDeliveryTime: { type: Number },
  delayCount: { type: Number, default: 0 },
});

export const Parcel = mongoose.models.Parcel || mongoose.model('Parcel', ParcelSchema);
export const Company = mongoose.models.Company || mongoose.model('Company', CompanySchema);
export const Agent = mongoose.models.Agent || mongoose.model('Agent', AgentSchema);
export const Hub = mongoose.models.Hub || mongoose.model('Hub', HubSchema);
export const ParcelEvent = mongoose.models.ParcelEvent || mongoose.model('ParcelEvent', ParcelEventSchema);
export const Analytics = mongoose.models.Analytics || mongoose.model('Analytics', AnalyticsSchema);

