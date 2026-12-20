import { LostFoundItem } from '../models/LostFoundItem.js';
import { Notification } from '../models/Notification.js';

// Helper to generate unique item ID
const generateItemId = async () => {
  let isUnique = false;
  let code = '';
  while (!isUnique) {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    code = `LF-${randomNum}`;
    const existing = await LostFoundItem.findOne({ itemId: code });
    if (!existing) isUnique = true;
  }
  return code;
};

// @desc    Report a lost or found item
// @route   POST /api/lost-found
// @access  Private
export const createItem = async (req, res, next) => {
  try {
    const { name, type, category, description, location, dateLostOrFound, imageUrl } = req.body;

    if (!name || !type || !category || !description || !location || !dateLostOrFound) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields (name, type, category, description, location, date).',
      });
    }

    const itemId = await generateItemId();

    const item = await LostFoundItem.create({
      itemId,
      name: name.trim(),
      type,
      category,
      description: description.trim(),
      location: location.trim(),
      dateLostOrFound: new Date(dateLostOrFound),
      imageUrl: imageUrl || null,
      reporter: req.user._id,
      status: 'Open',
    });

    // Check for potential matches automatically
    const oppositeType = type === 'Lost' ? 'Found' : 'Lost';
    const matchKeywords = name.trim().split(/\s+/).filter((w) => w.length > 2);
    const keywordRegex = matchKeywords.map((k) => `(${k})`).join('|');

    const potentialMatches = await LostFoundItem.find({
      type: oppositeType,
      category,
      status: 'Open',
      _id: { $ne: item._id },
      $or: [
        { location: { $regex: location.trim(), $options: 'i' } },
        ...(keywordRegex ? [{ name: { $regex: keywordRegex, $options: 'i' } }] : []),
      ],
    }).limit(3);

    // If matches found, notify the reporter
    if (potentialMatches.length > 0) {
      await Notification.create({
        recipient: req.user._id,
        title: 'Potential Match Found!',
        message: `We found ${potentialMatches.length} possible matching ${oppositeType.toLowerCase()} item(s) for your report "${item.name}". Check the item details to view potential matches.`,
        type: 'lost_found',
        relatedId: item.itemId,
        link: `/lost-found/${item._id}`,
      });
    }

    res.status(201).json({
      success: true,
      message: `${type} item reported successfully.`,
      item,
      matchesCount: potentialMatches.length,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all lost and found listings (Public or Private)
// @route   GET /api/lost-found
// @access  Public
export const getItems = async (req, res, next) => {
  try {
    const {
      type,
      category,
      location,
      status,
      search,
      page = 1,
      limit = 12,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};

    if (type && type !== 'All') query.type = type;
    if (category && category !== 'All') query.category = category;
    if (status && status !== 'All') query.status = status;
    if (location && location !== 'All') query.location = { $regex: location, $options: 'i' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { itemId: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await LostFoundItem.countDocuments(query);

    // Important Privacy Rule: Exclude reporter personal details in public list
    const items = await LostFoundItem.find(query)
      .populate('reporter', 'name department')
      .select('-claims.claimantPhone -claims.claimantEmail')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)) || 1,
      currentPage: parseInt(page),
      items,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single item details and suggest potential matches
// @route   GET /api/lost-found/:id
// @access  Public / Private
export const getItemById = async (req, res, next) => {
  try {
    const item = await LostFoundItem.findById(req.params.id)
      .populate('reporter', 'name department')
      .populate('returnConfirmation.verifiedBy', 'name');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    // Determine potential matches: opposite type, same category or overlapping keywords/location
    const oppositeType = item.type === 'Lost' ? 'Found' : 'Lost';
    const matchKeywords = item.name.split(/\s+/).filter((w) => w.length > 2);
    const keywordRegex = matchKeywords.map((k) => `(${k})`).join('|');

    const potentialMatches = await LostFoundItem.find({
      type: oppositeType,
      category: item.category,
      _id: { $ne: item._id },
      $or: [
        { location: { $regex: item.location.slice(0, 5), $options: 'i' } },
        ...(keywordRegex ? [{ name: { $regex: keywordRegex, $options: 'i' } }] : []),
      ],
    })
      .populate('reporter', 'name department')
      .select('itemId name type category location dateLostOrFound imageUrl status createdAt')
      .limit(4);

    // Check if the requesting user has already claimed or is reporter
    let isReporter = false;
    let userClaim = null;
    if (req.user) {
      isReporter = item.reporter._id.toString() === req.user._id.toString();
      userClaim = item.claims.find(
        (c) => c.claimant.toString() === req.user._id.toString()
      );
    }

    res.status(200).json({
      success: true,
      item,
      isReporter,
      userClaim,
      potentialMatches,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit a claim for an item
// @route   POST /api/lost-found/:id/claims
// @access  Private
export const submitClaim = async (req, res, next) => {
  try {
    const { proofDescription, claimantPhone } = req.body;

    if (!proofDescription || !proofDescription.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide proof of ownership or identifying characteristics of the item.',
      });
    }

    const item = await LostFoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    if (item.reporter.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot submit a claim on an item that you reported.',
      });
    }

    // Check if user already submitted a pending claim
    const alreadyClaimed = item.claims.some(
      (c) => c.claimant.toString() === req.user._id.toString() && c.status === 'Pending'
    );
    if (alreadyClaimed) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active claim under review for this item.',
      });
    }

    item.claims.push({
      claimant: req.user._id,
      claimantName: req.user.name,
      claimantEmail: req.user.email,
      claimantPhone: claimantPhone || req.user.phone || '',
      proofDescription: proofDescription.trim(),
      status: 'Pending',
    });

    if (item.status === 'Open') {
      item.status = 'Claimed';
    }

    await item.save();

    // Notify the item reporter
    await Notification.create({
      recipient: item.reporter,
      title: 'New Claim Received',
      message: `Someone submitted a claim for your reported item "${item.name}". Please review their verification details.`,
      type: 'claim',
      relatedId: item.itemId,
      link: `/lost-found/${item._id}`,
    });

    res.status(201).json({
      success: true,
      message: 'Claim submitted successfully. The reporter or campus staff will review your proof.',
      item,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Review claim (Approve/Reject)
// @route   PATCH /api/lost-found/:id/claims/:claimId
// @access  Private (Reporter or Staff/Admin)
export const reviewClaim = async (req, res, next) => {
  try {
    const { status, reviewNotes } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Claim status must be either Approved or Rejected.',
      });
    }

    const item = await LostFoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const isReporter = item.reporter.toString() === req.user._id.toString();
    const isStaffOrAdmin = ['staff', 'admin'].includes(req.user.role);

    if (!isReporter && !isStaffOrAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Only the item reporter or campus staff can review claims.',
      });
    }

    const claim = item.claims.id(req.params.claimId);
    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    claim.status = status;
    claim.reviewedAt = new Date();
    claim.reviewedBy = req.user._id;
    claim.reviewNotes = reviewNotes || '';

    // If approved, mark other pending claims as rejected or keep as claimed
    if (status === 'Approved') {
      item.claims.forEach((c) => {
        if (c._id.toString() !== claim._id.toString() && c.status === 'Pending') {
          c.status = 'Rejected';
          c.reviewedAt = new Date();
          c.reviewNotes = 'Another claim was verified and approved for this item.';
        }
      });
    } else {
      // If rejected and no other pending claims, revert item status to Open
      const hasOtherPending = item.claims.some(
        (c) => c._id.toString() !== claim._id.toString() && c.status === 'Pending'
      );
      if (!hasOtherPending && item.status !== 'Returned') {
        item.status = 'Open';
      }
    }

    await item.save();

    // Notify claimant
    await Notification.create({
      recipient: claim.claimant,
      title: `Claim ${status}`,
      message: `Your claim on item "${item.name}" was ${status.toLowerCase()} by ${
        isStaffOrAdmin ? 'campus staff' : 'the reporter'
      }. ${reviewNotes ? `Note: ${reviewNotes}` : ''}`,
      type: 'claim',
      relatedId: item.itemId,
      link: `/lost-found/${item._id}`,
    });

    res.status(200).json({
      success: true,
      message: `Claim has been ${status.toLowerCase()}.`,
      item,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark item as returned and confirm
// @route   PATCH /api/lost-found/:id/return
// @access  Private (Reporter or Staff/Admin)
export const confirmReturn = async (req, res, next) => {
  try {
    const { returnedTo, notes } = req.body;

    const item = await LostFoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const isReporter = item.reporter.toString() === req.user._id.toString();
    const isStaffOrAdmin = ['staff', 'admin'].includes(req.user.role);

    if (!isReporter && !isStaffOrAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Only the reporter or campus staff can mark an item as returned.',
      });
    }

    item.status = 'Returned';
    item.returnConfirmation = {
      returnedTo: returnedTo || 'Verified Owner',
      returnedDate: new Date(),
      verifiedBy: req.user._id,
      notes: notes || 'Item returned to verified owner',
    };

    await item.save();

    res.status(200).json({
      success: true,
      message: 'Item has been successfully marked as returned.',
      item,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in user's reported items
// @route   GET /api/lost-found/my
// @access  Private
export const getMyItems = async (req, res, next) => {
  try {
    const items = await LostFoundItem.find({ reporter: req.user._id })
      .populate('claims.claimant', 'name email department')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (err) {
    next(err);
  }
};
