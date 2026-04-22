const express = require('express');
const router = express.Router();
const { getProjects, getProject, createProject, updateProject, deleteProject, enquireProject, getMyProjects } = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, authorize('builder', 'admin'), getMyProjects);
router.get('/', getProjects);
router.get('/:id', getProject);
router.post('/', protect, authorize('builder', 'admin'), createProject);
router.put('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);
router.post('/:id/enquire', protect, enquireProject);

module.exports = router;
