import { addressRepository } from '../repositories/addressRepository.js';

export const addressService = {
  // Add new address
  addAddress: async (userId, addressData) => {
    // Basic validation
    if (!addressData.street_address || !addressData.city || !addressData.country) {
      throw new Error('Street, City and Country are required');
    }

    return await addressRepository.create({
      ...addressData,
      user_id: userId,
      address_type: addressData.address_type || 'shipping',
      is_default: addressData.is_default || false
    });
  },

  // Get user addresses
  getUserAddresses: async (userId) => {
    return await addressRepository.findByUserId(userId);
  },

  // Delete address (ensure ownership)
  deleteAddress: async (userId, addressId) => {
    const address = await addressRepository.findById(addressId);
    if (!address) throw new Error('Address not found');
    
    if (address.user_id.toString() !== userId.toString()) {
      throw new Error('Not authorized to delete this address');
    }

    return await addressRepository.delete(addressId);
  }
};