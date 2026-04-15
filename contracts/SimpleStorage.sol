// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title SimpleStorage
 * @dev A simple contract to store and retrieve values
 */
contract SimpleStorage {
    uint256 public storedValue;
    
    mapping(address => uint256) public userValues;
    address[] public users;
    
    event ValueChanged(address indexed user, uint256 newValue, uint256 timestamp);
    event ValueIncremented(address indexed user, uint256 newValue);

    /**
     * @dev Store value in variable
     * @param newValue value to store
     */
    function setValue(uint256 newValue) public {
        storedValue = newValue;
        
        // Track user if new
        if (userValues[msg.sender] == 0 && newValue != 0) {
            users.push(msg.sender);
        }
        
        userValues[msg.sender] = newValue;
        emit ValueChanged(msg.sender, newValue, block.timestamp);
    }

    /**
     * @dev Return current stored value
     * @return Current stored value
     */
    function getValue() public view returns (uint256) {
        return storedValue;
    }

    /**
     * @dev Get user's stored value
     * @return User's stored value
     */
    function getUserValue() public view returns (uint256) {
        return userValues[msg.sender];
    }

    /**
     * @dev Get contract's ETH balance
     * @return Contract balance in wei
     */
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Increment stored value by 1
     */
    function increment() public {
        storedValue += 1;
        emit ValueIncremented(msg.sender, storedValue);
    }

    /**
     * @dev Increment by custom amount
     * @param amount Amount to increment by
     */
    function incrementBy(uint256 amount) public {
        storedValue += amount;
        emit ValueIncremented(msg.sender, storedValue);
    }

    /**
     * @dev Reset value to 0
     */
    function reset() public {
        storedValue = 0;
        userValues[msg.sender] = 0;
        emit ValueChanged(msg.sender, 0, block.timestamp);
    }

    /**
     * @dev Get total users who have set values
     */
    function getUsersCount() public view returns (uint256) {
        return users.length;
    }

    /**
     * @dev Allow contract to receive Ether
     */
    receive() external payable {
        emit ValueChanged(msg.sender, msg.value, block.timestamp);
    }
}
