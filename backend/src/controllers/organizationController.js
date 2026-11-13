import mongoose from 'mongoose';
import Organization from '../models/Organization.js';

// Create Organization
export const createOrganization = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Organization name is required'
      });
    }

    const existingOrganization = await Organization.findOne({
      name: name.trim()
    });

    if (existingOrganization) {
      return res.status(400).json({
        message: 'Organization already exists'
      });
    }

    const organization = await Organization.create({
      name: name.trim()
    });

    return res.status(201).json({
      message: 'Organization created successfully',
      organization
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to create organization',
      error: error.message
    });
  }
};


// Get All Organizations
export const getOrganizations = async (req, res) => {
  try {
    const organizations = await Organization.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      totalOrganizations: organizations.length,
      organizations
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch organizations',
      error: error.message
    });
  }
};


// Update Organization
export const updateOrganization = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid organization ID'
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Organization name is required'
      });
    }

    const organization = await Organization.findById(id);

    if (!organization) {
      return res.status(404).json({
        message: 'Organization not found'
      });
    }

    const duplicateOrganization = await Organization.findOne({
      name: name.trim(),
      _id: { $ne: id }
    });

    if (duplicateOrganization) {
      return res.status(400).json({
        message: 'Another organization with this name already exists'
      });
    }

    organization.name = name.trim();
    await organization.save();

    return res.status(200).json({
      message: 'Organization updated successfully',
      organization
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to update organization',
      error: error.message
    });
  }
};


// Archive Organization
export const archiveOrganization = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid organization ID'
      });
    }

    const organization = await Organization.findById(id);

    if (!organization) {
      return res.status(404).json({
        message: 'Organization not found'
      });
    }

    if (organization.status === 'archived') {
      return res.status(400).json({
        message: 'Organization is already archived'
      });
    }

    organization.status = 'archived';
    await organization.save();

    return res.status(200).json({
      message: 'Organization archived successfully',
      organization
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to archive organization',
      error: error.message
    });
  }
};


// Activate Organization
export const activateOrganization = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid organization ID'
      });
    }

    const organization = await Organization.findById(id);

    if (!organization) {
      return res.status(404).json({
        message: 'Organization not found'
      });
    }

    if (organization.status === 'active') {
      return res.status(400).json({
        message: 'Organization is already active'
      });
    }

    organization.status = 'active';
    await organization.save();

    return res.status(200).json({
      message: 'Organization activated successfully',
      organization
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Failed to activate organization',
      error: error.message
    });
  }
};
export const getOrganizationById = async (req, res) => {
  try {
    const organization = await Organization.findById(req.params.id);

    if (!organization) {
      return res.status(404).json({
        message: 'Organization not found'
      });
    }

    res.status(200).json({
      organization
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching organization',
      error: error.message
    });
  }
};
