const hre = require("hardhat");

async function main() {
  console.log("Deploying ParcelChain contracts to Polygon Amoy...");

  // Deploy CompanyRegistry
  console.log("\n1. Deploying CompanyRegistry...");
  const CompanyRegistry = await hre.ethers.getContractFactory("CompanyRegistry");
  const companyRegistry = await CompanyRegistry.deploy();
  await companyRegistry.waitForDeployment();
  const companyRegistryAddress = await companyRegistry.getAddress();
  console.log("CompanyRegistry deployed to:", companyRegistryAddress);

  // Deploy AgentRegistry
  console.log("\n2. Deploying AgentRegistry...");
  const AgentRegistry = await hre.ethers.getContractFactory("AgentRegistry");
  const agentRegistry = await AgentRegistry.deploy(companyRegistryAddress);
  await agentRegistry.waitForDeployment();
  const agentRegistryAddress = await agentRegistry.getAddress();
  console.log("AgentRegistry deployed to:", agentRegistryAddress);

  // Deploy ParcelManager
  console.log("\n3. Deploying ParcelManager...");
  const ParcelManager = await hre.ethers.getContractFactory("ParcelManager");
  const parcelManager = await ParcelManager.deploy(companyRegistryAddress, agentRegistryAddress);
  await parcelManager.waitForDeployment();
  const parcelManagerAddress = await parcelManager.getAddress();
  console.log("ParcelManager deployed to:", parcelManagerAddress);

  console.log("\n✅ All contracts deployed successfully!");
  console.log("\nContract Addresses:");
  console.log("CompanyRegistry:", companyRegistryAddress);
  console.log("AgentRegistry:", agentRegistryAddress);
  console.log("ParcelManager:", parcelManagerAddress);

  // Save addresses to a file
  const fs = require("fs");
  const addresses = {
    CompanyRegistry: companyRegistryAddress,
    AgentRegistry: agentRegistryAddress,
    ParcelManager: parcelManagerAddress,
    network: "polygon-amoy",
    deployedAt: new Date().toISOString(),
  };
  
  fs.writeFileSync(
    "./contracts-addresses.json",
    JSON.stringify(addresses, null, 2)
  );
  console.log("\n📝 Contract addresses saved to contracts-addresses.json");
  
  // Create .env.local file with contract addresses
  const envContent = `# Contract Addresses (Auto-generated after deployment)
NEXT_PUBLIC_COMPANY_REGISTRY_ADDRESS=${companyRegistryAddress}
NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS=${agentRegistryAddress}
NEXT_PUBLIC_PARCEL_MANAGER_ADDRESS=${parcelManagerAddress}
`;
  
  // Append to .env.local if it exists, or create it
  const envLocalPath = "./.env.local";
  if (fs.existsSync(envLocalPath)) {
    const existingContent = fs.readFileSync(envLocalPath, "utf8");
    if (!existingContent.includes("NEXT_PUBLIC_COMPANY_REGISTRY_ADDRESS")) {
      fs.appendFileSync(envLocalPath, "\n" + envContent);
      console.log("✅ Contract addresses added to .env.local");
    } else {
      console.log("⚠️  Contract addresses already exist in .env.local");
    }
  } else {
    fs.writeFileSync(envLocalPath, envContent);
    console.log("✅ Created .env.local with contract addresses");
  }
  
  console.log("\n🔗 Frontend Connection:");
  console.log("Add these to your .env file:");
  console.log(`NEXT_PUBLIC_COMPANY_REGISTRY_ADDRESS=${companyRegistryAddress}`);
  console.log(`NEXT_PUBLIC_AGENT_REGISTRY_ADDRESS=${agentRegistryAddress}`);
  console.log(`NEXT_PUBLIC_PARCEL_MANAGER_ADDRESS=${parcelManagerAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

