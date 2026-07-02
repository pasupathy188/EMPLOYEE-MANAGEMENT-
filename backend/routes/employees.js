const express = require('express');
const { body, validationResult } = require('express-validator');
const Employee = require('../models/Employee');
const { auth, isAdmin, isManager } = require('../middleware/auth');

const upload = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/employees
// @desc    Get all employees
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', department = '', status = '', sortBy = 'createdAt', order = 'desc' } = req.query;

    const query = { isDeleted: { $ne: true } };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) {
      query.department = department;
    }

    if (status) {
      query.status = status;
    }

    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const employees = await Employee.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const total = await Employee.countDocuments(query);

    res.json({
      employees,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/employees/:id
// @desc    Get employee by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json(employee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/employees
// @desc    Create new employee
// @access  Private (Admin/Manager)
router.post('/', [auth, isManager, upload.single('profilePicture')], [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('position').trim().notEmpty().withMessage('Position is required'),
  body('hireDate').isISO8601().withMessage('Valid hire date is required'),
  body('salary').isNumeric().withMessage('Salary must be a number')
], async (req, res) => {
  try {
    // Manually handle validation errors if needed, or rely on express-validator logic usually being before multer?
    // Note: express-validator might struggle if body is multipart/form-data.
    // Usually validation middlewares run on req.body which is populated by multer.
    // So multer MUST come before validation middleware.

    // Changing the order in the replacement content below:

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { employeeId, firstName, lastName, email, phone, department, position, hireDate, salary, dateOfBirth, gender, status } = req.body;

    // parse address from string if it comes as stringified JSON (common in FormData)
    let address = req.body.address;
    if (typeof address === 'string') {
      try {
        address = JSON.parse(address);
      } catch (e) {
        address = {};
      }
    }

    // Check if employee ID already exists
    if (employeeId) {
      const existing = await Employee.findOne({ employeeId });
      if (existing) {
        return res.status(400).json({ message: 'Employee ID already exists' });
      }
    }

    // Check if email already exists
    const existingEmail = await Employee.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Generate employee ID if not provided
    let empId = employeeId;
    if (!empId) {
      const count = await Employee.countDocuments();
      empId = `EMP${String(count + 1).padStart(4, '0')}`;
    }

    const profilePicture = req.file ? `/uploads/${req.file.filename}` : '';

    const employee = new Employee({
      employeeId: empId,
      firstName,
      lastName,
      email,
      phone,
      department,
      position,
      hireDate,
      salary,
      address,
      dateOfBirth,
      gender,
      status: status || 'active',
      profilePicture
    });

    await employee.save();
    res.status(201).json(employee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/employees/:id
// @desc    Update employee
// @access  Private (Admin/Manager)
router.put('/:id', [auth, isManager, upload.single('profilePicture')], [
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().trim().notEmpty().withMessage('Phone cannot be empty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Parse address if it is a string
    if (req.body.address && typeof req.body.address === 'string') {
      try {
        req.body.address = JSON.parse(req.body.address);
      } catch (e) {
        // keep as is or ignore
      }
    }

    // Check email uniqueness if email is being updated
    if (req.body.email && req.body.email !== employee.email) {
      const existingEmail = await Employee.findOne({ email: req.body.email });
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    // Update profile picture if provided
    if (req.file) {
      employee.profilePicture = `/uploads/${req.file.filename}`;
    }

    Object.assign(employee, req.body);
    await employee.save();

    res.json(employee);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/employees/:id
// @desc    Delete employee
// @access  Private (Admin only)
router.delete('/:id', [auth, isAdmin], async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Soft delete
    employee.isDeleted = true;
    await employee.save();
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/employees/stats/overview
// @desc    Get employee statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const total = await Employee.countDocuments({ isDeleted: { $ne: true } });
    const active = await Employee.countDocuments({ status: 'active', isDeleted: { $ne: true } });
    const inactive = await Employee.countDocuments({ status: 'inactive', isDeleted: { $ne: true } });
    const terminated = await Employee.countDocuments({ status: 'terminated', isDeleted: { $ne: true } });

    const departments = await Employee.aggregate([
      { $match: { isDeleted: { $ne: true } } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      total,
      active,
      inactive,
      terminated,
      departments
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

