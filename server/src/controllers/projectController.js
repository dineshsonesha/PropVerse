const Project = require('../models/Project');
const Enquiry = require('../models/Enquiry');
const slugify = require('slugify');
const { v4: uuidv4 } = require('uuid');

const buildSlug = (name) => slugify(name, { lower: true, strict: true }) + '-' + uuidv4().substring(0, 6);

// @desc    Get all projects
// @route   GET /api/projects
const getProjects = async (req, res, next) => {
  try {
    const { city, launchType, minPrice, maxPrice, reraStatus, page = 1, limit = 12 } = req.query;
    const filter = { status: 'active' };
    if (city) filter['address.city'] = { $regex: city, $options: 'i' };
    if (launchType) filter.launchType = launchType;
    if (reraStatus) filter.reraStatus = reraStatus;
    if (minPrice || maxPrice) {
      filter['priceRange.min'] = {};
      if (minPrice) filter['priceRange.min'].$gte = Number(minPrice);
      if (maxPrice) filter['priceRange.min'].$lte = Number(maxPrice);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [projects, total] = await Promise.all([
      Project.find(filter).populate('builder', 'name agencyName profilePic isVerified').sort({ isPremium: -1, createdAt: -1 }).skip(skip).limit(Number(limit)),
      Project.countDocuments(filter),
    ]);
    res.json({ success: true, total, pages: Math.ceil(total / Number(limit)), currentPage: Number(page), projects });
  } catch (error) { next(error); }
};

// @desc    Get single project
// @route   GET /api/projects/:id
const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate('builder', 'name agencyName profilePic phone email isVerified bio');
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    await Project.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ success: true, project });
  } catch (error) { next(error); }
};

// @desc    Create project
// @route   POST /api/projects
const createProject = async (req, res, next) => {
  try {
    const body = req.body;
    body.builder = req.user._id;
    body.builderName = req.user.agencyName || req.user.name;
    body.slug = buildSlug(body.name);
    const project = await Project.create(body);
    res.status(201).json({ success: true, message: 'Project created', project });
  } catch (error) { next(error); }
};

// @desc    Update project
// @route   PUT /api/projects/:id
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    if (project.builder.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, project: updated });
  } catch (error) { next(error); }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    if (project.builder.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await project.deleteOne();
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) { next(error); }
};

// @desc    Enquire about project
// @route   POST /api/projects/:id/enquire
const enquireProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    const enquiry = await Enquiry.create({
      project: project._id,
      sender: req.user._id,
      recipient: project.builder,
      name: req.body.name || req.user.name,
      email: req.body.email || req.user.email,
      phone: req.body.phone || req.user.phone,
      message: req.body.message,
    });
    await Project.findByIdAndUpdate(req.params.id, { $inc: { enquiryCount: 1 } });
    res.status(201).json({ success: true, message: 'Enquiry sent', enquiry });
  } catch (error) { next(error); }
};

// @desc    Get builder's projects
// @route   GET /api/projects/my
const getMyProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ builder: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, projects });
  } catch (error) { next(error); }
};

module.exports = { getProjects, getProject, createProject, updateProject, deleteProject, enquireProject, getMyProjects };
