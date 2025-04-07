// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title Model3DNFT
 * @dev A contract for creating and managing 3D model NFTs with licensing terms
 */
contract Model3DNFT is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;
    
    // Model metadata structure
    struct ModelMetadata {
        address creator;
        string licenseType; // personal, commercial, exclusive
        uint256 createdAt;
        bool transferable;
    }
    
    // Mapping from token ID to metadata
    mapping(uint256 => ModelMetadata) public modelMetadata;
    
    // Events
    event ModelMinted(uint256 indexed tokenId, address indexed creator, address indexed owner, string licenseType);
    event LicenseUpdated(uint256 indexed tokenId, string licenseType);
    event TransferabilityUpdated(uint256 indexed tokenId, bool transferable);
    
    constructor() ERC721("3D Model Hub NFT", "3DMODEL") Ownable(msg.sender) {}
    
    /**
     * @dev Mint a new 3D model NFT
     * @param to The address that will own the minted token
     * @param tokenURI The token URI for the NFT metadata
     * @param licenseType The type of license for the model
     * @param transferable Whether the NFT can be transferred
     * @return The newly minted token ID
     */
    function mintToken(
        address to,
        string memory tokenURI,
        string memory licenseType,
        bool transferable
    ) public returns (uint256) {
        require(
            keccak256(abi.encodePacked(licenseType)) == keccak256(abi.encodePacked("personal")) ||
            keccak256(abi.encodePacked(licenseType)) == keccak256(abi.encodePacked("commercial")) ||
            keccak256(abi.encodePacked(licenseType)) == keccak256(abi.encodePacked("exclusive")),
            "Invalid license type"
        );
        
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        _mint(to, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        
        // Store metadata
        modelMetadata[newTokenId] = ModelMetadata({
            creator: msg.sender,
            licenseType: licenseType,
            createdAt: block.timestamp,
            transferable: transferable
        });
        
        emit ModelMinted(newTokenId, msg.sender, to, licenseType);
        
        return newTokenId;
    }
    
    /**
     * @dev Update the license type for a token
     * @param tokenId The ID of the token
     * @param newLicenseType The new license type
     */
    function updateLicense(uint256 tokenId, string memory newLicenseType) external {
        require(_exists(tokenId), "Token does not exist");
        require(
            ownerOf(tokenId) == msg.sender || 
            modelMetadata[tokenId].creator == msg.sender, 
            "Not token owner or creator"
        );
        require(
            keccak256(abi.encodePacked(newLicenseType)) == keccak256(abi.encodePacked("personal")) ||
            keccak256(abi.encodePacked(newLicenseType)) == keccak256(abi.encodePacked("commercial")) ||
            keccak256(abi.encodePacked(newLicenseType)) == keccak256(abi.encodePacked("exclusive")),
            "Invalid license type"
        );
        
        modelMetadata[tokenId].licenseType = newLicenseType;
        
        emit LicenseUpdated(tokenId, newLicenseType);
    }
    
    /**
     * @dev Update whether a token is transferable
     * @param tokenId The ID of the token
     * @param transferable Whether the token is transferable
     */
    function setTransferability(uint256 tokenId, bool transferable) external {
        require(_exists(tokenId), "Token does not exist");
        require(
            ownerOf(tokenId) == msg.sender || 
            modelMetadata[tokenId].creator == msg.sender, 
            "Not token owner or creator"
        );
        
        modelMetadata[tokenId].transferable = transferable;
        
        emit TransferabilityUpdated(tokenId, transferable);
    }
    
    /**
     * @dev Get the metadata for a token
     * @param tokenId The ID of the token
     * @return The metadata for the token
     */
    function getModelMetadata(uint256 tokenId) external view returns (ModelMetadata memory) {
        require(_exists(tokenId), "Token does not exist");
        return modelMetadata[tokenId];
    }
    
    /**
     * @dev Override to add transferability check
     */
    function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
        if (tokenId > 0) { // Skip check during minting
            require(
                modelMetadata[tokenId].transferable || 
                modelMetadata[tokenId].creator == msg.sender ||
                owner() == msg.sender,
                "Token is not transferable"
            );
        }
        return super._update(to, tokenId, auth);
    }
    
    /**
     * @dev Withdraw contract balance to the owner
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");
        
        (bool success, ) = owner().call{value: balance}("");
        require(success, "Withdrawal failed");
    }
}