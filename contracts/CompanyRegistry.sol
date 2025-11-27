// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CompanyRegistry {
    struct Company {
        uint256 companyId;
        address companyWallet;
        string metadataHash; // IPFS hash
        bool isVerified;
        uint256 registeredAt;
    }

    mapping(uint256 => Company) public companies;
    mapping(address => uint256) public walletToCompanyId;
    uint256 public nextCompanyId = 1;
    address public admin;

    event CompanyRegistered(
        uint256 indexed companyId,
        address indexed companyWallet,
        string metadataHash,
        uint256 timestamp
    );

    event CompanyVerified(uint256 indexed companyId, bool isVerified);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function registerCompany(
        address _companyWallet,
        string memory _metadataHash
    ) external returns (uint256) {
        require(walletToCompanyId[_companyWallet] == 0, "Company already registered");
        
        uint256 companyId = nextCompanyId++;
        companies[companyId] = Company({
            companyId: companyId,
            companyWallet: _companyWallet,
            metadataHash: _metadataHash,
            isVerified: false,
            registeredAt: block.timestamp
        });
        
        walletToCompanyId[_companyWallet] = companyId;
        
        emit CompanyRegistered(companyId, _companyWallet, _metadataHash, block.timestamp);
        return companyId;
    }

    function verifyCompany(uint256 _companyId, bool _isVerified) external onlyAdmin {
        require(companies[_companyId].companyId != 0, "Company not found");
        companies[_companyId].isVerified = _isVerified;
        emit CompanyVerified(_companyId, _isVerified);
    }

    function getCompany(uint256 _companyId) external view returns (Company memory) {
        return companies[_companyId];
    }

    function isCompanyVerified(uint256 _companyId) external view returns (bool) {
        return companies[_companyId].isVerified;
    }
}

