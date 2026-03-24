// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CarbonToken (CT)
 * @notice ERC-20-style carbon credit token for the CarbonChain platform.
 *         1 CT ≈ 0.5 kWh saved below the monthly baseline (300 kWh).
 */
contract CarbonToken {
    // ── ERC-20 metadata ──────────────────────────────────────────────────────
    string public constant name     = "Carbon Token";
    string public constant symbol   = "CT";
    uint8  public constant decimals = 18;

    // ── State ─────────────────────────────────────────────────────────────────
    address public owner;
    uint256 public totalSupply;

    mapping(address => uint256)                     public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    // Platform minter role
    mapping(address => bool) public isMinter;

    // Carbon metadata per address
    struct CarbonStats {
        uint256 totalMinted;     // lifetime CT minted
        uint256 carbonSavedKg;   // cumulative kg CO2 saved (scaled ×1000)
        uint256 uploadCount;
    }
    mapping(address => CarbonStats) public carbonStats;

    // ── Events ────────────────────────────────────────────────────────────────
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner_, address indexed spender, uint256 value);
    event Mint(address indexed to, uint256 amount, uint256 carbonSavedKg);
    event Burn(address indexed from, uint256 amount);
    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);

    // ── Modifiers ─────────────────────────────────────────────────────────────
    modifier onlyOwner() {
        require(msg.sender == owner, "CT: not owner");
        _;
    }

    modifier onlyMinter() {
        require(isMinter[msg.sender] || msg.sender == owner, "CT: not minter");
        _;
    }

    // ── Constructor ───────────────────────────────────────────────────────────
    constructor() {
        owner = msg.sender;
        isMinter[msg.sender] = true;
    }

    // ── ERC-20 Core ───────────────────────────────────────────────────────────

    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 allowed = allowance[from][msg.sender];
        require(allowed >= amount, "CT: allowance exceeded");
        allowance[from][msg.sender] = allowed - amount;
        _transfer(from, to, amount);
        return true;
    }

    function _transfer(address from, address to, uint256 amount) internal {
        require(from != address(0), "CT: from zero");
        require(to   != address(0), "CT: to zero");
        require(balanceOf[from] >= amount, "CT: insufficient balance");
        balanceOf[from] -= amount;
        balanceOf[to]   += amount;
        emit Transfer(from, to, amount);
    }

    // ── Minting ───────────────────────────────────────────────────────────────

    /**
     * @notice Mint tokens as a reward for carbon savings.
     * @param to            Recipient address.
     * @param amount        Amount in wei (18 decimals).
     * @param carbonSavedKg kg CO2 saved × 1000 (integer, no decimals on-chain).
     */
    function mint(address to, uint256 amount, uint256 carbonSavedKg) external onlyMinter {
        require(to != address(0), "CT: mint to zero");
        totalSupply      += amount;
        balanceOf[to]    += amount;

        CarbonStats storage stats = carbonStats[to];
        stats.totalMinted    += amount;
        stats.carbonSavedKg  += carbonSavedKg;
        stats.uploadCount    += 1;

        emit Mint(to, amount, carbonSavedKg);
        emit Transfer(address(0), to, amount);
    }

    // ── Burning ───────────────────────────────────────────────────────────────

    function burn(uint256 amount) external {
        require(balanceOf[msg.sender] >= amount, "CT: burn exceeds balance");
        balanceOf[msg.sender] -= amount;
        totalSupply           -= amount;
        emit Burn(msg.sender, amount);
        emit Transfer(msg.sender, address(0), amount);
    }

    // ── Marketplace helper ────────────────────────────────────────────────────

    /**
     * @notice Atomic peer-to-peer transfer (called by marketplace contract or backend).
     */
    function marketTransfer(address from, address to, uint256 amount) external onlyMinter {
        _transfer(from, to, amount);
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    function addMinter(address minter) external onlyOwner {
        isMinter[minter] = true;
        emit MinterAdded(minter);
    }

    function removeMinter(address minter) external onlyOwner {
        isMinter[minter] = false;
        emit MinterRemoved(minter);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "CT: zero owner");
        owner = newOwner;
    }
}
