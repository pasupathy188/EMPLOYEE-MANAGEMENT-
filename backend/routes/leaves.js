const express = require('express');
const { body, validationResult } = require('express-validator');
const Leave = require('../models/Leave');
const Employee = require('../models/Employee');
const { auth, isManager } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/leaves
// @desc    Get all leaves
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', employeeId = '' } = req.query;

    const query = {};

    // If not admin/manager, only show own leaves
    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ email: req.user.email });
      if (employee) {
        query.employee = employee._id;
      } else {
        return res.json({ leaves: [], totalPages: 0, currentPage: 1, total: 0 });
      }
    } else if (employeeId) {
      query.employee = employeeId;
    }

    if (status) {
      query.status = status;
    }

    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName email employeeId department')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Leave.countDocuments(query);

    res.json({
      leaves,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/leaves/:id
// @desc    Get leave by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate('employee', 'firstName lastName email employeeId department')
      .populate('approvedBy', 'name email');

    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    // Check if user has permission to view this leave
    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ email: req.user.email });
      if (employee && leave.employee._id.toString() !== employee._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    res.json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/leaves
// @desc    Create new leave request
// @access  Private
router.post('/', auth, [
  body('leaveType').isIn(['sick', 'vacation', 'personal', 'maternity', 'paternity', 'bereavement', 'other']).withMessage('Invalid leave type'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('reason').trim().notEmpty().withMessage('Reason is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { leaveType, startDate, endDate, reason, employeeId } = req.body;

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      return res.status(400).json({ message: 'Start date must be before end date' });
    }

    if (start < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }

    // Find employee
    let employee;
    if (req.user.role === 'employee') {
      employee = await Employee.findOne({ email: req.user.email });
    } else if (employeeId) {
      employee = await Employee.findById(employeeId);
    }

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check for overlapping leaves
    const overlappingLeave = await Leave.findOne({
      employee: employee._id,
      status: { $in: ['pending', 'approved'] },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } }
      ]
    });

    if (overlappingLeave) {
      return res.status(400).json({ message: 'You have an overlapping leave request' });
    }

    // Calculate days
    const timeDiff = end.getTime() - start.getTime();
    const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1;

    const leave = new Leave({
      employee: employee._id,
      leaveType,
      startDate: start,
      endDate: end,
      days,
      reason
    });

    await leave.save();
    await leave.populate('employee', 'firstName lastName email employeeId department');

    res.status(201).json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/leaves/:id/approve
// @desc    Approve leave request
// @access  Private (Manager/Admin)
router.put('/:id/approve', [auth, isManager], [
  body('status').isIn(['approved', 'rejected']).withMessage('Invalid status'),
  body('rejectionReason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, rejectionReason } = req.body;
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Leave request has already been processed' });
    }

    leave.status = status;
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();

    if (status === 'rejected' && rejectionReason) {
      leave.rejectionReason = rejectionReason;
    }

    await leave.save();
    await leave.populate('employee', 'firstName lastName email employeeId department');
    await leave.populate('approvedBy', 'name email');

    res.json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/leaves/:id
// @desc    Update leave request (only pending leaves)
// @access  Private
router.put('/:id', auth, [
  body('leaveType').optional().isIn(['sick', 'vacation', 'personal', 'maternity', 'paternity', 'bereavement', 'other']),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
  body('reason').optional().trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    // Check if user has permission
    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ email: req.user.email });
      if (!employee || leave.employee.toString() !== employee._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending leaves can be updated' });
    }

    if (req.body.startDate && req.body.endDate) {
      const start = new Date(req.body.startDate);
      const end = new Date(req.body.endDate);

      if (start > end) {
        return res.status(400).json({ message: 'Start date must be before end date' });
      }
    }

    Object.assign(leave, req.body);
    await leave.save();
    await leave.populate('employee', 'firstName lastName email employeeId department');

    res.json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/leaves/:id
// @desc    Delete leave request (only pending leaves)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    // Check if user has permission
    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ email: req.user.email });
      if (!employee || leave.employee.toString() !== employee._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending leaves can be deleted' });
    }

    await leave.deleteOne();
    res.json({ message: 'Leave request deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/leaves/stats/overview
// @desc    Get leave statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const query = {};

    if (req.user.role === 'employee') {
      const employee = await Employee.findOne({ email: req.user.email });
      if (employee) {
        query.employee = employee._id;
      }
    }

    const total = await Leave.countDocuments(query);
    const pending = await Leave.countDocuments({ ...query, status: 'pending' });
    const approved = await Leave.countDocuments({ ...query, status: 'approved' });
    const rejected = await Leave.countDocuments({ ...query, status: 'rejected' });

    const byType = await Leave.aggregate([
      { $match: query },
      { $group: { _id: '$leaveType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      total,
      pending,
      approved,
      rejected,
      byType
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

