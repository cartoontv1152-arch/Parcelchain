// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./CompanyRegistry.sol";

contract AgentRegistry {
    struct Agent {
        uint256 agentId;
        uint256 companyId;
        address agentWallet;
        string role; // "pickup", "hub", "last-mile"
        bool isActive;
        uint256 registeredAt;
    }

    mapping(uint256 => Agent) public agents;
    mapping(address => uint256) public walletToAgentId;
    uint256 public nextAgentId = 1;
    CompanyRegistry public companyRegistry;

    event AgentRegistered(
        uint256 indexed agentId,
        uint256 indexed companyId,
        address indexed agentWallet,
        string role,
        uint256 timestamp
    );

    event AgentStatusChanged(uint256 indexed agentId, bool isActive);

    modifier onlyCompany(uint256 _companyId) {
        require(
            companyRegistry.getCompany(_companyId).companyWallet == msg.sender,
            "Only company wallet"
        );
        _;
    }

    constructor(address _companyRegistry) {
        companyRegistry = CompanyRegistry(_companyRegistry);
    }

    function registerAgent(
        uint256 _companyId,
        address _agentWallet,
        string memory _role
    ) external onlyCompany(_companyId) returns (uint256) {
        require(walletToAgentId[_agentWallet] == 0, "Agent already registered");
        require(bytes(companyRegistry.getCompany(_companyId).metadataHash).length > 0, "Company not found");
        
        uint256 agentId = nextAgentId++;
        agents[agentId] = Agent({
            agentId: agentId,
            companyId: _companyId,
            agentWallet: _agentWallet,
            role: _role,
            isActive: true,
            registeredAt: block.timestamp
        });
        
        walletToAgentId[_agentWallet] = agentId;
        
        emit AgentRegistered(agentId, _companyId, _agentWallet, _role, block.timestamp);
        return agentId;
    }

    function setAgentStatus(uint256 _agentId, bool _isActive) external {
        require(agents[_agentId].agentId != 0, "Agent not found");
        require(
            msg.sender == agents[_agentId].agentWallet ||
            msg.sender == companyRegistry.getCompany(agents[_agentId].companyId).companyWallet,
            "Unauthorized"
        );
        agents[_agentId].isActive = _isActive;
        emit AgentStatusChanged(_agentId, _isActive);
    }

    function getAgent(uint256 _agentId) external view returns (Agent memory) {
        return agents[_agentId];
    }

    function isAgentActive(uint256 _agentId) external view returns (bool) {
        return agents[_agentId].isActive;
    }
}

