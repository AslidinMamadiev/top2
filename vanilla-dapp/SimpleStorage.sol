// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title SimpleStorage
 * @dev Store & retrieve value in a variable
 */
contract SimpleStorage {
    uint256 public storedValue;
    mapping(address => uint256) public userValues;

    event ValueChanged(address indexed user, uint256 newValue);
    event ValueRetrieved(address indexed user, uint256 value);

    /**
     * @dev Store value in variable
     * @param newValue value to store
     */
    function setValue(uint256 newValue) public {
        storedValue = newValue;
        userValues[msg.sender] = newValue;
        emit ValueChanged(msg.sender, newValue);
    }

    /**
     * @dev Return value
     * @return value stored value
     */
    function getValue() public view returns (uint256) {
        return storedValue;
    }

    /**
     * @dev Get user's stored value
     * @return value user's stored value
     */
    function getUserValue() public view returns (uint256) {
        return userValues[msg.sender];
    }

    /**
     * @dev Get contract balance
     * @return balance contract balance in wei
     */
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Increment stored value
     */
    function increment() public {
        storedValue += 1;
        emit ValueChanged(msg.sender, storedValue);
    }

    /**
     * @dev Allow to receive Ether
     */
    receive() external payable {}
}
