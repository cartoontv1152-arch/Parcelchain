// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./CompanyRegistry.sol";
import "./AgentRegistry.sol";

contract ParcelManager {
    enum Status {
        Created,
        PickedUp,
        InTransit,
        ArrivedHub,
        LeftHub,
        OutForDelivery,
        Delivered,
        FailedAttempt,
        Returned
    }

    struct Parcel {
        uint256 parcelId;
        address sender;
        uint256 companyId;
        bytes32 senderHash;
        bytes32 receiverHash;
        string metadataHash; // IPFS hash
        Status currentStatus;
        uint256 createdAt;
        uint256 eventsCount;
    }

    struct ParcelEvent {
        uint256 parcelId;
        Status status;
        uint256 timestamp;
        bytes32 locationCode;
        address agent;
        string proofCid; // IPFS CID for photo/proof
    }

    mapping(uint256 => Parcel) public parcels;
    mapping(uint256 => ParcelEvent[]) public parcelEvents;
    mapping(uint256 => uint256[]) public companyParcels; // companyId => parcelIds
    mapping(address => uint256[]) public userParcels; // sender => parcelIds
    
    uint256 public nextParcelId = 1;
    CompanyRegistry public companyRegistry;
    AgentRegistry public agentRegistry;

    event ParcelCreated(
        uint256 indexed parcelId,
        address indexed sender,
        uint256 indexed companyId,
        bytes32 senderHash,
        bytes32 receiverHash,
        uint256 timestamp
    );

    event ParcelEventAdded(
        uint256 indexed parcelId,
        Status status,
        uint256 timestamp,
        bytes32 locationCode,
        address indexed agent,
        string proofCid
    );

    modifier onlyCompanyOrAgent(uint256 _companyId, uint256 _agentId) {
        if (_agentId > 0) {
            require(agentRegistry.isAgentActive(_agentId), "Agent not active");
            require(agentRegistry.getAgent(_agentId).companyId == _companyId, "Agent not from company");
        } else {
            require(
                companyRegistry.getCompany(_companyId).companyWallet == msg.sender,
                "Only company wallet"
            );
        }
        _;
    }

    constructor(address _companyRegistry, address _agentRegistry) {
        companyRegistry = CompanyRegistry(_companyRegistry);
        agentRegistry = AgentRegistry(_agentRegistry);
    }

    function createParcel(
        uint256 _companyId,
        bytes32 _senderHash,
        bytes32 _receiverHash,
        string memory _metadataHash
    ) external returns (uint256) {
        require(bytes(companyRegistry.getCompany(_companyId).metadataHash).length > 0, "Company not found");
        
        uint256 parcelId = nextParcelId++;
        parcels[parcelId] = Parcel({
            parcelId: parcelId,
            sender: msg.sender,
            companyId: _companyId,
            senderHash: _senderHash,
            receiverHash: _receiverHash,
            metadataHash: _metadataHash,
            currentStatus: Status.Created,
            createdAt: block.timestamp,
            eventsCount: 0
        });
        
        companyParcels[_companyId].push(parcelId);
        userParcels[msg.sender].push(parcelId);
        
        emit ParcelCreated(
            parcelId,
            msg.sender,
            _companyId,
            _senderHash,
            _receiverHash,
            block.timestamp
        );
        
        return parcelId;
    }

    function addParcelEvent(
        uint256 _parcelId,
        Status _status,
        bytes32 _locationCode,
        string memory _proofCid,
        uint256 _agentId
    ) external {
        Parcel storage parcel = parcels[_parcelId];
        require(parcel.parcelId != 0, "Parcel not found");
        
        uint256 companyId = parcel.companyId;
        
        // Verify authorization
        if (_agentId > 0) {
            require(agentRegistry.isAgentActive(_agentId), "Agent not active");
            require(agentRegistry.getAgent(_agentId).companyId == companyId, "Agent not from company");
            require(
                msg.sender == agentRegistry.getAgent(_agentId).agentWallet ||
                msg.sender == companyRegistry.getCompany(companyId).companyWallet,
                "Unauthorized"
            );
        } else {
            require(
                msg.sender == companyRegistry.getCompany(companyId).companyWallet,
                "Only company wallet"
            );
        }
        
        // Validate status transition
        require(isValidStatusTransition(parcel.currentStatus, _status), "Invalid status transition");
        
        ParcelEvent memory newEvent = ParcelEvent({
            parcelId: _parcelId,
            status: _status,
            timestamp: block.timestamp,
            locationCode: _locationCode,
            agent: _agentId > 0 ? agentRegistry.getAgent(_agentId).agentWallet : address(0),
            proofCid: _proofCid
        });
        
        parcelEvents[_parcelId].push(newEvent);
        parcel.currentStatus = _status;
        parcel.eventsCount++;
        
        emit ParcelEventAdded(
            _parcelId,
            _status,
            block.timestamp,
            _locationCode,
            newEvent.agent,
            _proofCid
        );
    }

    function isValidStatusTransition(Status _current, Status _new) internal pure returns (bool) {
        // Define valid transitions
        if (_new == Status.Created) return false;
        if (_current == Status.Created && _new == Status.PickedUp) return true;
        if (_current == Status.PickedUp && (_new == Status.InTransit || _new == Status.ArrivedHub)) return true;
        if (_current == Status.InTransit && (_new == Status.ArrivedHub || _new == Status.OutForDelivery)) return true;
        if (_current == Status.ArrivedHub && (_new == Status.LeftHub || _new == Status.OutForDelivery)) return true;
        if (_current == Status.LeftHub && (_new == Status.ArrivedHub || _new == Status.OutForDelivery)) return true;
        if (_current == Status.OutForDelivery && (_new == Status.Delivered || _new == Status.FailedAttempt)) return true;
        if (_current == Status.FailedAttempt && _new == Status.OutForDelivery) return true;
        if (_current == Status.Delivered) return false;
        if (_current == Status.Returned) return false;
        return false;
    }

    function getParcel(uint256 _parcelId) external view returns (Parcel memory) {
        return parcels[_parcelId];
    }

    function getParcelEvents(uint256 _parcelId) external view returns (ParcelEvent[] memory) {
        return parcelEvents[_parcelId];
    }

    function getCompanyParcels(uint256 _companyId) external view returns (uint256[] memory) {
        return companyParcels[_companyId];
    }

    function getUserParcels(address _user) external view returns (uint256[] memory) {
        return userParcels[_user];
    }
}

