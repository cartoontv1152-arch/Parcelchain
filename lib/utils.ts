import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { ethers } from "ethers";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatAddress(address: string): string {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function hashString(str: string): `0x${string}` {
  return ethers.keccak256(ethers.toUtf8Bytes(str)) as `0x${string}`;
}

export function generateParcelId(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `PC-${timestamp}-${random}`;
}

export function getStatusLabel(status: number): string {
  const statusMap: { [key: number]: string } = {
    0: "Created",
    1: "Picked Up",
    2: "In Transit",
    3: "Arrived Hub",
    4: "Left Hub",
    5: "Out for Delivery",
    6: "Delivered",
    7: "Failed Attempt",
    8: "Returned",
  };
  return statusMap[status] || "Unknown";
}

export function getStatusColor(status: number): string {
  const colorMap: { [key: number]: string } = {
    0: "bg-gray-500",
    1: "bg-blue-500",
    2: "bg-yellow-500",
    3: "bg-purple-500",
    4: "bg-indigo-500",
    5: "bg-orange-500",
    6: "bg-green-500",
    7: "bg-red-500",
    8: "bg-pink-500",
  };
  return colorMap[status] || "bg-gray-500";
}

export function calculateEstimatedDelivery(
  createdAt: number,
  route: string
): Date {
  // Simple estimation based on route
  const baseHours = 24;
  const routeMultipliers: { [key: string]: number } = {
    local: 0.5,
    intercity: 1,
    interstate: 2,
    international: 5,
  };
  
  const multiplier = routeMultipliers[route] || 1;
  const estimatedHours = baseHours * multiplier;
  
  return new Date(createdAt * 1000 + estimatedHours * 60 * 60 * 1000);
}

export function validateImageUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return (
      urlObj.protocol === "http:" ||
      urlObj.protocol === "https:" ||
      url.startsWith("ipfs://") ||
      url.startsWith("Qm")
    );
  } catch {
    return false;
  }
}

