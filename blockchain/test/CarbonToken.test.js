const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CarbonToken", function () {
  let token, owner, minter, alice, bob;

  beforeEach(async () => {
    [owner, minter, alice, bob] = await ethers.getSigners();
    const CT = await ethers.getContractFactory("CarbonToken");
    token = await CT.deploy();
    await token.waitForDeployment();
  });

  it("has correct metadata", async () => {
    expect(await token.name()).to.equal("Carbon Token");
    expect(await token.symbol()).to.equal("CT");
    expect(await token.decimals()).to.equal(18);
    expect(await token.totalSupply()).to.equal(0n);
  });

  it("owner can mint tokens", async () => {
    const amount = ethers.parseUnits("27.5", 18);
    await token.mint(alice.address, amount, 55000n); // 55 kg × 1000
    expect(await token.balanceOf(alice.address)).to.equal(amount);
    expect(await token.totalSupply()).to.equal(amount);

    const stats = await token.carbonStats(alice.address);
    expect(stats.uploadCount).to.equal(1n);
  });

  it("allows ERC-20 transfer", async () => {
    const amount = ethers.parseUnits("10", 18);
    await token.mint(alice.address, amount, 0n);
    await token.connect(alice).transfer(bob.address, ethers.parseUnits("4", 18));
    expect(await token.balanceOf(bob.address)).to.equal(ethers.parseUnits("4", 18));
  });

  it("only minter can mint", async () => {
    await expect(
      token.connect(alice).mint(alice.address, 1n, 0n)
    ).to.be.revertedWith("CT: not minter");
  });

  it("owner can add minter", async () => {
    await token.addMinter(minter.address);
    const amount = ethers.parseUnits("5", 18);
    await token.connect(minter).mint(bob.address, amount, 10000n);
    expect(await token.balanceOf(bob.address)).to.equal(amount);
  });

  it("allows burning", async () => {
    const amount = ethers.parseUnits("20", 18);
    await token.mint(alice.address, amount, 0n);
    await token.connect(alice).burn(ethers.parseUnits("5", 18));
    expect(await token.balanceOf(alice.address)).to.equal(ethers.parseUnits("15", 18));
    expect(await token.totalSupply()).to.equal(ethers.parseUnits("15", 18));
  });

  it("marketTransfer works for minter", async () => {
    await token.mint(alice.address, ethers.parseUnits("10", 18), 0n);
    await token.marketTransfer(alice.address, bob.address, ethers.parseUnits("6", 18));
    expect(await token.balanceOf(bob.address)).to.equal(ethers.parseUnits("6", 18));
  });
});
