import { Complaint } from '../models/Complaint.js';
import { LostFoundItem } from '../models/LostFoundItem.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

// @desc    Get Student Dashboard Metrics
// @route   GET /api/dashboard/student
// @access  Private (Student)
export const getStudentDashboard = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    // Run parallel queries
    const [
      totalComplaints,
      submittedComplaints,
      inProgressComplaints,
      resolvedComplaints,
      myItemsCount,
      recentComplaints,
      recentItems,
      unreadNotificationsCount,
    ] = await Promise.all([
      Complaint.countDocuments({ reporter: studentId }),
      Complaint.countDocuments({ reporter: studentId, status: 'Submitted' }),
      Complaint.countDocuments({ reporter: studentId, status: 'In Progress' }),
      Complaint.countDocuments({ reporter: studentId, status: 'Resolved' }),
      LostFoundItem.countDocuments({ reporter: studentId }),
      Complaint.find({ reporter: studentId })
        .populate('assignedTo', 'name department')
        .sort({ createdAt: -1 })
        .limit(5),
      LostFoundItem.find({ status: { $in: ['Open', 'Claimed'] } })
        .sort({ createdAt: -1 })
        .limit(4)
        .select('itemId name type category location dateLostOrFound imageUrl status'),
      Notification.countDocuments({ recipient: studentId, isRead: false }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalComplaints,
          submittedComplaints,
          inProgressComplaints,
          resolvedComplaints,
          myItemsCount,
          unreadNotificationsCount,
        },
        recentComplaints,
        recentItems,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Admin Analytics & Dashboard Data
// @route   GET /api/dashboard/admin
// @access  Private (Staff, Admin)
export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      rejectedComplaints,
      reopenedComplaints,
      openLostFound,
      confirmedReturns,
      totalUsers,
      totalStaff,
      categoryStats,
      statusStats,
      recentActivity,
      repeatedLocations,
      resolvedDocs,
    ] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Submitted' }),
      Complaint.countDocuments({ status: 'In Progress' }),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.countDocuments({ status: 'Rejected' }),
      Complaint.countDocuments({ status: 'Reopened' }),
      LostFoundItem.countDocuments({ status: { $in: ['Open', 'Claimed'] } }),
      LostFoundItem.countDocuments({ status: 'Returned' }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: { $in: ['staff', 'admin'] } }),

      // Group complaints by category
      Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      // Group complaints by status
      Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // Recent 8 complaints activity
      Complaint.find()
        .populate('reporter', 'name department')
        .populate('assignedTo', 'name')
        .sort({ updatedAt: -1 })
        .limit(8),

      // Locations with highest complaints and repeated issues
      Complaint.aggregate([
        {
          $group: {
            _id: '$location',
            totalCount: { $sum: 1 },
            repeatedCount: {
              $sum: { $cond: [{ $eq: ['$isRepeatedIssue', true] }, 1, 0] },
            },
          },
        },
        { $sort: { totalCount: -1 } },
        { $limit: 6 },
      ]),

      // Fetch resolved documents to calculate average and median resolution time accurately
      Complaint.find({ status: 'Resolved', resolvedAt: { $ne: null } }).select(
        'createdAt resolvedAt'
      ),
    ]);

    // Calculate Average & Median Resolution Time in Hours
    let avgResolutionHours = 0;
    let medianResolutionHours = 0;

    if (resolvedDocs.length > 0) {
      const durationsInHours = resolvedDocs
        .map((doc) => {
          const diffMs = new Date(doc.resolvedAt) - new Date(doc.createdAt);
          return Math.max(0, diffMs / (1000 * 60 * 60));
        })
        .sort((a, b) => a - b);

      const totalHours = durationsInHours.reduce((sum, h) => sum + h, 0);
      avgResolutionHours = parseFloat((totalHours / durationsInHours.length).toFixed(1));

      const mid = Math.floor(durationsInHours.length / 2);
      medianResolutionHours =
        durationsInHours.length % 2 !== 0
          ? parseFloat(durationsInHours[mid].toFixed(1))
          : parseFloat(((durationsInHours[mid - 1] + durationsInHours[mid]) / 2).toFixed(1));
    }

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalComplaints,
          pendingComplaints,
          inProgressComplaints,
          resolvedComplaints,
          rejectedComplaints,
          reopenedComplaints,
          openLostFound,
          confirmedReturns,
          totalUsers,
          totalStaff,
          avgResolutionHours,
          medianResolutionHours,
        },
        categoryStats: categoryStats.map((c) => ({
          category: c._id,
          count: c.count,
        })),
        statusStats: statusStats.map((s) => ({
          status: s._id,
          count: s.count,
        })),
        repeatedLocations: repeatedLocations.map((loc) => ({
          location: loc._id,
          total: loc.totalCount,
          repeated: loc.repeatedCount,
        })),
        recentActivity,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Export complaints report as CSV
// @route   GET /api/dashboard/export/complaints
// @access  Private (Staff, Admin)
export const exportComplaintsCSV = async (req, res, next) => {
  try {
    const complaints = await Complaint.find()
      .populate('reporter', 'name email department')
      .populate('assignedTo', 'name department')
      .sort({ createdAt: -1 });

    let csv = 'Complaint ID,Title,Category,Location,Room,Priority,Status,Reporter,Reporter Email,Assigned Staff,Created At,Resolved At,Repeated Issue\n';

    complaints.forEach((c) => {
      const escape = (str) => `"${(str || '').toString().replace(/"/g, '""')}"`;
      csv += [
        escape(c.complaintId),
        escape(c.title),
        escape(c.category),
        escape(c.location),
        escape(c.roomNumber),
        escape(c.priority),
        escape(c.status),
        escape(c.reporter?.name),
        escape(c.reporter?.email),
        escape(c.assignedTo?.name || 'Unassigned'),
        escape(new Date(c.createdAt).toLocaleString()),
        escape(c.resolvedAt ? new Date(c.resolvedAt).toLocaleString() : 'N/A'),
        escape(c.isRepeatedIssue ? 'Yes' : 'No'),
      ].join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=complaints-report-${Date.now()}.csv`);
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
};
