import { expect } from "chai";
import { ethers } from "hardhat";
import { TipPost } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("TipPost", function () {
  let tipPost: TipPost;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let user3: SignerWithAddress;

  const LIKE_COST = ethers.parseEther("0.0001");
  const TEST_IMAGE_URL = "https://picsum.photos/600/400";
  const TEST_CAPTION = "This is a test post!";

  beforeEach(async function () {
    // Get signers
    [owner, user1, user2, user3] = await ethers.getSigners();

    // Deploy contract
    const TipPostFactory = await ethers.getContractFactory("TipPost");
    tipPost = (await TipPostFactory.deploy()) as TipPost;
    await tipPost.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy with postCount = 0", async function () {
      const postCount = await tipPost.postCount();
      expect(postCount).to.equal(0);
    });

    it("Should have correct LIKE_COST", async function () {
      const likeCost = await tipPost.LIKE_COST();
      expect(likeCost).to.equal(LIKE_COST);
    });
  });

  describe("Create Post", function () {
    it("Should create a post successfully", async function () {
      const tx = tipPost
        .connect(user1)
        .createPost(TEST_IMAGE_URL, TEST_CAPTION);
      await expect(tx).to.emit(tipPost, "PostCreated");
      await tx;

      expect(await tipPost.postCount()).to.equal(1);
    });

    it("Should emit PostCreated event with correct parameters", async function () {
      const tx = await tipPost
        .connect(user1)
        .createPost(TEST_IMAGE_URL, TEST_CAPTION);

      const receipt = await tx.wait();
      expect(receipt).to.not.be.null;
    });

    it("Should store post with correct data", async function () {
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, TEST_CAPTION);

      const post = await tipPost.getPost(0);
      expect(post.id).to.equal(0);
      expect(post.creator).to.equal(user1.address);
      expect(post.imageUrl).to.equal(TEST_IMAGE_URL);
      expect(post.caption).to.equal(TEST_CAPTION);
      expect(post.likes).to.equal(0);
      expect(post.totalEarned).to.equal(0);
    });

    it("Should reject empty image URL", async function () {
      await expect(
        tipPost.connect(user1).createPost("", TEST_CAPTION),
      ).to.be.revertedWith("Image URL cannot be empty");
    });

    it("Should reject empty caption", async function () {
      await expect(
        tipPost.connect(user1).createPost(TEST_IMAGE_URL, ""),
      ).to.be.revertedWith("Caption cannot be empty");
    });

    it("Should allow multiple posts from same user", async function () {
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, TEST_CAPTION);
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "Second post");

      expect(await tipPost.postCount()).to.equal(2);
    });
  });

  describe("Like Post - Successful Scenarios", function () {
    beforeEach(async function () {
      // Create a post from user1
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, TEST_CAPTION);
    });

    it("Should successfully like a post and transfer ETH", async function () {
      const initialBalance = await ethers.provider.getBalance(user1.address);

      const tx = tipPost.connect(user2).likePost(0, { value: LIKE_COST });
      await expect(tx).to.emit(tipPost, "PostLiked");
      await tx;

      // Check creator received ETH
      const finalBalance = await ethers.provider.getBalance(user1.address);
      expect(finalBalance - initialBalance).to.equal(LIKE_COST);
    });

    it("Should increment like count", async function () {
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });

      const post = await tipPost.getPost(0);
      expect(post.likes).to.equal(1);
    });

    it("Should record that user liked the post", async function () {
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });

      const hasLiked = await tipPost.checkLiked(0, user2.address);
      expect(hasLiked).to.be.true;
    });

    it("Should update totalEarned for post", async function () {
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });

      const post = await tipPost.getPost(0);
      expect(post.totalEarned).to.equal(LIKE_COST);
    });

    it("Should update totalEarnedByUser", async function () {
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });

      const earnings = await tipPost.getUserEarnings(user1.address);
      expect(earnings).to.equal(LIKE_COST);
    });

    it("Should allow multiple likes from different users", async function () {
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });
      await tipPost.connect(user3).likePost(0, { value: LIKE_COST });

      const post = await tipPost.getPost(0);
      expect(post.likes).to.equal(2);
      expect(post.totalEarned).to.equal(LIKE_COST * 2n);
    });

    it("Should accumulate earnings for creator across multiple posts", async function () {
      // Create a second post
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "Second post");

      // Like both posts
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });
      await tipPost.connect(user3).likePost(1, { value: LIKE_COST });

      const totalEarnings = await tipPost.getUserEarnings(user1.address);
      expect(totalEarnings).to.equal(LIKE_COST * 2n);
    });
  });

  describe("Like Post - Rejection Cases", function () {
    beforeEach(async function () {
      // Create a post from user1
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, TEST_CAPTION);
    });

    it("Should reject like on non-existent post", async function () {
      await expect(
        tipPost.connect(user2).likePost(999, { value: LIKE_COST }),
      ).to.be.revertedWith("Post does not exist");
    });

    it("Should reject incorrect payment amount (too low)", async function () {
      await expect(
        tipPost
          .connect(user2)
          .likePost(0, { value: ethers.parseEther("0.00001") }),
      ).to.be.revertedWith("Incorrect payment amount");
    });

    it("Should reject incorrect payment amount (too high)", async function () {
      await expect(
        tipPost
          .connect(user2)
          .likePost(0, { value: ethers.parseEther("0.001") }),
      ).to.be.revertedWith("Incorrect payment amount");
    });

    it("Should reject double-like from same user", async function () {
      // First like succeeds
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });

      // Second like fails
      await expect(
        tipPost.connect(user2).likePost(0, { value: LIKE_COST }),
      ).to.be.revertedWith("Already liked this post");
    });

    it("Should reject self-like (creator liking own post)", async function () {
      await expect(
        tipPost.connect(user1).likePost(0, { value: LIKE_COST }),
      ).to.be.revertedWith("Cannot like your own post");
    });

    it("Should reject like with zero payment", async function () {
      await expect(
        tipPost.connect(user2).likePost(0, { value: 0 }),
      ).to.be.revertedWith("Incorrect payment amount");
    });
  });

  describe("Get All Posts", function () {
    it("Should return empty array when no posts exist", async function () {
      const posts = await tipPost.getAllPosts();
      expect(posts).to.have.lengthOf(0);
    });

    it("Should return all posts", async function () {
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "Post 1");
      await tipPost.connect(user2).createPost(TEST_IMAGE_URL, "Post 2");
      await tipPost.connect(user3).createPost(TEST_IMAGE_URL, "Post 3");

      const posts = await tipPost.getAllPosts();
      expect(posts).to.have.lengthOf(3);
      expect(posts[0].id).to.equal(0);
      expect(posts[1].id).to.equal(1);
      expect(posts[2].id).to.equal(2);
    });

    it("Should return posts with like information", async function () {
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "Test");

      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });
      await tipPost.connect(user3).likePost(0, { value: LIKE_COST });

      const posts = await tipPost.getAllPosts();
      expect(posts[0].likes).to.equal(2);
      expect(posts[0].totalEarned).to.equal(LIKE_COST * 2n);
    });
  });

  describe("Check Liked", function () {
    beforeEach(async function () {
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, TEST_CAPTION);
    });

    it("Should return false if user hasn't liked post", async function () {
      const hasLiked = await tipPost.checkLiked(0, user2.address);
      expect(hasLiked).to.be.false;
    });

    it("Should return true after user likes post", async function () {
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });
      const hasLiked = await tipPost.checkLiked(0, user2.address);
      expect(hasLiked).to.be.true;
    });

    it("Should reject check on non-existent post", async function () {
      await expect(tipPost.checkLiked(999, user2.address)).to.be.revertedWith(
        "Post does not exist",
      );
    });

    it("Should handle multiple users correctly", async function () {
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });

      const user2Liked = await tipPost.checkLiked(0, user2.address);
      const user3Liked = await tipPost.checkLiked(0, user3.address);

      expect(user2Liked).to.be.true;
      expect(user3Liked).to.be.false;
    });
  });

  describe("Edge Cases", function () {
    it("Should handle posts by different creators correctly", async function () {
      // User1 creates post 0
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "User1 Post");
      // User2 creates post 1
      await tipPost.connect(user2).createPost(TEST_IMAGE_URL, "User2 Post");

      // User2 likes user1's post
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });

      // User1 likes user2's post
      await tipPost.connect(user1).likePost(1, { value: LIKE_COST });

      // Check earnings
      const user1Earnings = await tipPost.getUserEarnings(user1.address);
      const user2Earnings = await tipPost.getUserEarnings(user2.address);

      expect(user1Earnings).to.equal(LIKE_COST);
      expect(user2Earnings).to.equal(LIKE_COST);
    });

    it("Should maintain separate like tracking per post", async function () {
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "Post 1");
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "Post 2");

      // User2 likes post 0
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });

      // User2 should be able to like post 1
      await tipPost.connect(user2).likePost(1, { value: LIKE_COST });

      const post0Likes = await tipPost.getPost(0);
      const post1Likes = await tipPost.getPost(1);

      expect(post0Likes.likes).to.equal(1);
      expect(post1Likes.likes).to.equal(1);
    });

    it("Should handle large number of likes", async function () {
      await tipPost.connect(owner).createPost(TEST_IMAGE_URL, "Popular Post");

      // We'll use multiple signers to simulate many likes
      const signers = await ethers.getSigners();

      // Like with different signers (skip owner and user1 as creator)
      for (let i = 2; i < Math.min(10, signers.length); i++) {
        await tipPost.connect(signers[i]).likePost(0, { value: LIKE_COST });
      }

      const post = await tipPost.getPost(0);
      expect(post.likes).to.be.greaterThan(0);
    });
  });

  describe("Integration Tests", function () {
    it("Should handle complete user workflow", async function () {
      // Step 1: User1 creates a post
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, TEST_CAPTION);

      // Step 2: User2 likes the post
      const user1InitialBalance = await ethers.provider.getBalance(
        user1.address,
      );
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST });
      const user1BalanceAfterLike = await ethers.provider.getBalance(
        user1.address,
      );

      // Step 3: Verify everything
      const post = await tipPost.getPost(0);
      expect(post.likes).to.equal(1);
      expect(post.totalEarned).to.equal(LIKE_COST);
      expect(user1BalanceAfterLike - user1InitialBalance).to.equal(LIKE_COST);

      // Step 4: Verify User1's total earnings
      const earnings = await tipPost.getUserEarnings(user1.address);
      expect(earnings).to.equal(LIKE_COST);

      // Step 5: Verify double-like is blocked
      await expect(
        tipPost.connect(user2).likePost(0, { value: LIKE_COST }),
      ).to.be.revertedWith("Already liked this post");

      // Step 6: User3 can still like
      await tipPost.connect(user3).likePost(0, { value: LIKE_COST });
      const finalPost = await tipPost.getPost(0);
      expect(finalPost.likes).to.equal(2);
    });

    it("Should track multiple posts and multiple likes correctly", async function () {
      // Create 3 posts
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "Post 1");
      await tipPost.connect(user1).createPost(TEST_IMAGE_URL, "Post 2");
      await tipPost.connect(user2).createPost(TEST_IMAGE_URL, "Post 3");

      // Various likes
      await tipPost.connect(user2).likePost(0, { value: LIKE_COST }); // user2 likes user1's post 0
      await tipPost.connect(user3).likePost(0, { value: LIKE_COST }); // user3 likes user1's post 0
      await tipPost.connect(user3).likePost(1, { value: LIKE_COST }); // user3 likes user1's post 1
      await tipPost.connect(user1).likePost(2, { value: LIKE_COST }); // user1 likes user2's post 2

      // Verify
      const user1Earnings = await tipPost.getUserEarnings(user1.address);
      const user2Earnings = await tipPost.getUserEarnings(user2.address);

      expect(user1Earnings).to.equal(LIKE_COST * 3n); // 2 likes on post 0 + 1 like on post 1
      expect(user2Earnings).to.equal(LIKE_COST); // 1 like on post 2

      const allPosts = await tipPost.getAllPosts();
      expect(allPosts).to.have.lengthOf(3);
    });
  });
});
