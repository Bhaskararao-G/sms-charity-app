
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
      return res.status(409).json({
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

export const getOrganizations = async (req, res) => {
  try {
    const organizations = await Organization.find()
      .sort({ name: 1 });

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
