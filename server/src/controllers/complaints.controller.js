import { Complaint } from '../models/Complaint.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

// Helper to generate unique complaint ID
const generateComplaintId = async () => {
  let isUnique = false;
  let code = '';
  while (!isUnique) {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    code = `CMP-${randomNum}`;
    const existing = await Complaint.findOne({ complaintId: code });
    if (!existing) isUnique = true;
  }
  return code;
};

// @desc    Submit a new complaint
// @route   POST /api/complaints
// @access  Private (Student, Staff, Admin)
export const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, location, roomNumber, priority, imageUrl } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, category, and campus location.',
      });
    }

    // Check for existing active complaints in the same location and category (within last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const existingSimilar = await Complaint.find({
      category,
      location: { $regex: new RegExp(`^${location.trim()}$`, 'i') },
      status: { $in: ['Submitted', 'In Progress'] },
      createdAt: { $gte: thirtyDaysAgo },
    });

    const isRepeatedIssue = existingSimilar.length > 0;
    const repeatCount = existingSimilar.length;

    const complaintId = await generateComplaintId();

    const complaint = await Complaint.create({
      complaintId,
      title: title.trim(),
      description: description.trim(),
      category,
      location: location.trim(),
      roomNumber: roomNumber ? roomNumber.trim() : '',
      priority: priority || (isRepeatedIssue ? 'High' : 'Medium'),
      imageUrl: imageUrl || null,
      reporter: req.user._id,
      isRepeatedIssue,
      repeatCount,
      statusHistory: [
        {
          status: 'Submitted',
          changedBy: req.user._id,
          changedByName: req.user.name,
          changedAt: new Date(),
          reasonOrNote: isRepeatedIssue
            ? `Initial submission (Flagged as repeated issue - ${repeatCount} prior active report(s) in this area)`
            : 'Initial complaint submission',
        },
      ],
    });

    // Notify admins/staff about new complaint
    const staffMembers = await User.find({ role: { $in: ['admin', 'staff'] } }).select('_id');
    if (staffMembers.length > 0) {
      const notifications = staffMembers.map((staff) => ({
        recipient: staff._id,
        title: 'New Maintenance Complaint',
        message: `New ${complaint.priority} priority complaint [${complaint.complaintId}] reported at ${complaint.location} (${complaint.category}).`,
        type: 'complaint',
        relatedId: complaint.complaintId,
        link: `/admin/complaints/${complaint._id}`,
      }));
      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in student's complaints
// @route   GET /api/complaints/my
// @access  Private
export const getMyComplaints = async (req, res, next) => {
  try {
    const { status, category, search, page = 1, limit = 10 } = req.query;
    const query = { reporter: req.user._id };

    if (status && status !== 'All') {
      query.status = status;
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { complaintId: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Complaint.countDocuments(query);

    const complaints = await Complaint.find(query)
      .populate('assignedTo', 'name email role department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: complaints.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)) || 1,
      currentPage: parseInt(page),
      complaints,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all complaints (Staff / Admin)
// @route   GET /api/complaints
// @access  Private (Staff, Admin)
export const getAllComplaints = async (req, res, next) => {
  try {
    const {
      status,
      category,
      priority,
      location,
      search,
      isRepeated,
      assignedTo,
      page = 1,
      limit = 15,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};

    if (status && status !== 'All') query.status = status;
    if (category && category !== 'All') query.category = category;
    if (priority && priority !== 'All') query.priority = priority;
    if (location && location !== 'All') query.location = { $regex: location, $options: 'i' };
    if (isRepeated === 'true') query.isRepeatedIssue = true;
    if (assignedTo && assignedTo !== 'All') query.assignedTo = assignedTo;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { complaintId: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Complaint.countDocuments(query);

    const complaints = await Complaint.find(query)
      .populate('reporter', 'name email studentId department phone')
      .populate('assignedTo', 'name email department')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: complaints.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)) || 1,
      currentPage: parseInt(page),
      complaints,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single complaint details
// @route   GET /api/complaints/:id
// @access  Private (Reporter or Staff/Admin)
export const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('reporter', 'name email studentId department phone')
      .populate('assignedTo', 'name email department phone')
      .populate('statusHistory.changedBy', 'name role email');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found with the specified ID',
      });
    }

    // Ownership check: If student, must be reporter
    if (
      req.user.role === 'student' &&
      complaint.reporter._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to view this complaint.',
      });
    }

    res.status(200).json({
      success: true,
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update complaint status
// @route   PATCH /api/complaints/:id/status
// @access  Private (Staff, Admin only - students cannot resolve their own complaints)
export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, reasonOrNote } = req.body;

    const validStatuses = ['Submitted', 'In Progress', 'Resolved', 'Rejected', 'Reopened'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    // Require reason for Rejected or Reopened
    if ((status === 'Rejected' || status === 'Reopened') && (!reasonOrNote || !reasonOrNote.trim())) {
      return res.status(400).json({
        success: false,
        message: `A reason is mandatory when marking a complaint as ${status}.`,
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    complaint.status = status;
    if (status === 'Resolved') {
      complaint.resolvedAt = new Date();
    } else if (status === 'Reopened') {
      complaint.resolvedAt = null;
    }

    complaint.statusHistory.push({
      status,
      changedBy: req.user._id,
      changedByName: req.user.name,
      changedAt: new Date(),
      reasonOrNote: reasonOrNote || `Status updated to ${status}`,
    });

    await complaint.save();

    // Notify the student reporter
    await Notification.create({
      recipient: complaint.reporter,
      title: `Complaint Status Updated: ${status}`,
      message: `Your complaint [${complaint.complaintId}] "${complaint.title}" has been updated to "${status}". ${
        reasonOrNote ? `Note: ${reasonOrNote}` : ''
      }`,
      type: 'complaint',
      relatedId: complaint.complaintId,
      link: `/student/complaints/${complaint._id}`,
    });

    res.status(200).json({
      success: true,
      message: `Complaint status updated to ${status}`,
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Assign complaint to staff member
// @route   PATCH /api/complaints/:id/assign
// @access  Private (Staff, Admin)
export const assignComplaint = async (req, res, next) => {
  try {
    const { staffId, priority, note } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    let assignedStaff = null;
    if (staffId) {
      assignedStaff = await User.findById(staffId);
      if (!assignedStaff || !['staff', 'admin'].includes(assignedStaff.role)) {
        return res.status(400).json({
          success: false,
          message: 'Target user must be a valid staff or admin member.',
        });
      }
      complaint.assignedTo = assignedStaff._id;
    } else {
      complaint.assignedTo = null;
    }

    if (priority) {
      complaint.priority = priority;
    }

    complaint.statusHistory.push({
      status: complaint.status,
      changedBy: req.user._id,
      changedByName: req.user.name,
      changedAt: new Date(),
      reasonOrNote: assignedStaff
        ? `Assigned to ${assignedStaff.name} (${assignedStaff.department}). ${note || ''}`
        : `Unassigned. ${note || ''}`,
    });

    await complaint.save();

    if (assignedStaff) {
      await Notification.create({
        recipient: assignedStaff._id,
        title: 'New Complaint Assignment',
        message: `You were assigned complaint [${complaint.complaintId}] "${complaint.title}" at ${complaint.location}.`,
        type: 'complaint',
        relatedId: complaint.complaintId,
        link: `/admin/complaints/${complaint._id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Check for repeated complaints in a location and category
// @route   GET /api/complaints/check-repeat
// @access  Private
export const checkRepeat = async (req, res, next) => {
  try {
    const { location, category } = req.query;
    if (!location || !category) {
      return res.status(200).json({ success: true, count: 0, items: [] });
    }

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const existing = await Complaint.find({
      category,
      location: { $regex: new RegExp(`^${location.trim()}$`, 'i') },
      status: { $in: ['Submitted', 'In Progress'] },
      createdAt: { $gte: thirtyDaysAgo },
    }).select('complaintId title location category status createdAt');

    res.status(200).json({
      success: true,
      count: existing.length,
      isRepeated: existing.length > 0,
      existing,
    });
  } catch (err) {
    next(err);
  }
};
