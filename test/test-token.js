const { expect } = require("chai");
const { ethers } = require("hardhat");



describe("Manasvi Token (MNS)", function () {
  let Token, token, owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    Token = await ethers.getContractFactory("Token");
    token = await Token.deploy(1000); // initial supply = 1000 tokens
    await token.deployed();
  });

  it("Should assign initial supply to owner", async function () {
    const ownerBalance = await token.balanceOf(owner.address);
    const totalSupply = await token.totalSupply();
    expect(ownerBalance).to.equal(totalSupply);
  });

  it("Should transfer tokens between accounts", async function () {
    await token.transfer(addr1.address, 100);
    expect(await token.balanceOf(addr1.address)).to.equal(100);
  });

  it("Should fail if sender has insufficient balance", async function () {
    await expect(
      token.connect(addr1).transfer(owner.address, 10)
    ).to.be.revertedWith("Insufficient balance");
  });

  it("Should approve and set allowance correctly", async function () {
    await token.approve(addr1.address, 50);
    const allowance = await token.allowance(owner.address, addr1.address);
    expect(allowance).to.equal(50);
  });

  it("Should transfer tokens using allowance", async function () {
    await token.approve(addr1.address, 100); // owner approves addr1
    await token.connect(addr1).transferFrom(owner.address, addr2.address, 50);
    
    expect(await token.balanceOf(addr2.address)).to.equal(50);
    expect(await token.allowance(owner.address, addr1.address)).to.equal(50); // 100 - 50 used
  });

  it("Should not transferFrom if allowance is exceeded", async function () {
    await token.approve(addr1.address, 30);
    await expect(
      token.connect(addr1).transferFrom(owner.address, addr2.address, 50)
    ).to.be.revertedWith("Allowance exceeded");
  });

  it("Should only allow owner to mint tokens", async function () {
  const initialSupply = await token.totalSupply();
  await token.mint(500); // owner mints 500 tokens
  const newSupply = await token.totalSupply();

  const expectedIncrease = ethers.BigNumber.from(5000); // 500 * 10^1
  expect(newSupply).to.equal(initialSupply.add(expectedIncrease));

  const ownerBalance = await token.balanceOf(owner.address);
  expect(ownerBalance).to.equal(newSupply);
});


  it("Should not allow non-owner to mint tokens", async function () {
    await expect(token.connect(addr1).mint(100)).to.be.revertedWith("Not the owner");
  });
});
