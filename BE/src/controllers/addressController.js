import { addressService } from '../services/addressService.js';

export const addressController = {
  getAddresses: async (req, res) => {
    try {
      const addresses = await addressService.getUserAddresses(req.user.id);
      res.json({ success: true, data: addresses });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  addAddress: async (req, res) => {
    try {
      const address = await addressService.addAddress(req.user.id, req.body);
      res.status(201).json({ success: true, data: address });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  deleteAddress: async (req, res) => {
    try {
      await addressService.deleteAddress(req.user.id, req.params.id);
      res.json({ success: true, message: 'Address deleted' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
};