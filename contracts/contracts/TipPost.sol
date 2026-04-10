// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TipPost
 * @dev A pay-to-like social platform where users post images with captions
 * and others can tip the creator with real ETH.
 */

contract TipPost {
    // ============ STRUCTS ============
    
    /// @dev Post struct containing all post information
    struct Post {
        uint256 id;
        address creator;
        string imageUrl;
        string caption;
        uint256 likes;
        uint256 totalEarned;
        uint256 timestamp;
    }

    // ============ STATE VARIABLES ============
    
    /// @dev Total number of posts created
    uint256 public postCount = 0;
    
    /// @dev Cost to like a post (0.0001 ETH)
    uint256 public constant LIKE_COST = 0.0001 ether;

    // ============ MAPPINGS ============
    
    /// @dev Maps post ID to Post struct
    mapping(uint256 => Post) public posts;
    
    /// @dev Maps post ID to (address to bool) to track if user has liked
    mapping(uint256 => mapping(address => bool)) public hasLiked;
    
    /// @dev Maps user address to total ETH earned from tips
    mapping(address => uint256) public totalEarnedByUser;

    // ============ EVENTS ============
    
    /// @dev Emitted when a new post is created
    /// @param id The post ID
    /// @param creator The address of the post creator
    /// @param imageUrl The image URL
    /// @param caption The post caption
    /// @param timestamp When the post was created
    event PostCreated(
        uint256 indexed id,
        address indexed creator,
        string imageUrl,
        string caption,
        uint256 timestamp
    );

    /// @dev Emitted when a post is liked and tipped
    /// @param postId The post ID that was liked
    /// @param liker The address of the user who liked
    /// @param creator The address of the post creator
    /// @param amount The ETH amount tipped
    /// @param timestamp When the like occurred
    event PostLiked(
        uint256 indexed postId,
        address indexed liker,
        address indexed creator,
        uint256 amount,
        uint256 timestamp
    );

    // ============ FUNCTIONS ============

    /**
     * @dev Create a new post
     * @param _imageUrl The URL of the post image
     * @param _caption The caption for the post
     * @notice Image URL and caption must not be empty
     */
    function createPost(
        string memory _imageUrl,
        string memory _caption
    ) external {
        // Validate inputs are not empty
        require(bytes(_imageUrl).length > 0, "Image URL cannot be empty");
        require(bytes(_caption).length > 0, "Caption cannot be empty");

        // Increment post count and use as ID
        uint256 postId = postCount;
        postCount++;

        // Create and store the post
        posts[postId] = Post({
            id: postId,
            creator: msg.sender,
            imageUrl: _imageUrl,
            caption: _caption,
            likes: 0,
            totalEarned: 0,
            timestamp: block.timestamp
        });

        // Emit event
        emit PostCreated(postId, msg.sender, _imageUrl, _caption, block.timestamp);
    }

    /**
     * @dev Like a post and tip the creator with ETH
     * @param _id The ID of the post to like
     * @notice Must send exactly LIKE_COST (0.0001 ETH)
     * @notice Cannot like a post you created
     * @notice Cannot like the same post twice
     */
    function likePost(uint256 _id) external payable {
        // Validate post exists
        require(_id < postCount, "Post does not exist");

        // Validate payment is exactly LIKE_COST
        require(msg.value == LIKE_COST, "Incorrect payment amount");

        Post storage post = posts[_id];

        // Validate user hasn't already liked this post
        require(!hasLiked[_id][msg.sender], "Already liked this post");

        // Validate user is not the creator (no self-liking)
        require(msg.sender != post.creator, "Cannot like your own post");

        // Mark as liked
        hasLiked[_id][msg.sender] = true;

        // Increment like count
        post.likes++;

        // Update earnings
        post.totalEarned += msg.value;
        totalEarnedByUser[post.creator] += msg.value;

        // Transfer ETH to the creator using .call
        (bool success, ) = post.creator.call{value: msg.value}("");
        require(success, "Failed to send ETH to creator");

        // Emit event
        emit PostLiked(_id, msg.sender, post.creator, msg.value, block.timestamp);
    }

    /**
     * @dev Get all posts as an array
     * @return Array of all Post structs
     */
    function getAllPosts() external view returns (Post[] memory) {
        Post[] memory allPosts = new Post[](postCount);
        
        for (uint256 i = 0; i < postCount; i++) {
            allPosts[i] = posts[i];
        }
        
        return allPosts;
    }

    /**
     * @dev Check if a user has liked a specific post
     * @param _postId The ID of the post
     * @param _user The address of the user
     * @return True if the user has liked the post, false otherwise
     */
    function checkLiked(
        uint256 _postId,
        address _user
    ) external view returns (bool) {
        require(_postId < postCount, "Post does not exist");
        return hasLiked[_postId][_user];
    }

    /**
     * @dev Get a specific post by ID
     * @param _id The ID of the post
     * @return The Post struct
     */
    function getPost(uint256 _id) external view returns (Post memory) {
        require(_id < postCount, "Post does not exist");
        return posts[_id];
    }

    /**
     * @dev Get the total earnings for a user
     * @param _user The address of the user
     * @return The total ETH earned from tips
     */
    function getUserEarnings(address _user) external view returns (uint256) {
        return totalEarnedByUser[_user];
    }
}
