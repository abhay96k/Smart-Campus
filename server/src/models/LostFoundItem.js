import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema(
  {
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    claimantName: {
      type: String,
      required: true,
    },
    claimantEmail: {
      type: String,
      required: true,
    },
    claimantPhone: {
      type: String,
      default: '',
    },
    proofDescription: {
      type: String,
      required: [true, 'Please provide proof of ownership or identifying details'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewNotes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

const lostFoundItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide an item name'],
      trim: true,
      maxlength: [100, 'Item name cannot exceed 100 characters'],
    },
    type: {
      type: String,
      enum: ['Lost', 'Found'],
      required: [true, 'Please specify if item is Lost or Found'],
      index: true,
    },
    category: {
      type: String,
      enum: [
        'Electronics',
        'Documents/IDs',
        'Keys',
        'Accessories/Bags',
        'Books/Notes',
        'Clothing',
        'Other',
      ],
      required: [true, 'Please select a category'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Please provide the last seen or found location'],
      trim: true,
      index: true,
    },
    dateLostOrFound: {
      type: Date,
      required: [true, 'Please provide the date lost or found'],
    },
    imageUrl: {
      type: String,
      default: null,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['Open', 'Claimed', 'Returned', 'Closed'],
      default: 'Open',
      index: true,
    },
    claims: [claimSchema],
    returnConfirmation: {
      returnedTo: {
        type: String,
        default: null,
      },
      returnedDate: {
        type: Date,
        default: null,
      },
      verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      notes: {
        type: String,
        default: '',
      },
    },
  },
  {
    timestamps: true,
  }
);

lostFoundItemSchema.index({ type: 1, category: 1, status: 1 });
lostFoundItemSchema.index({ name: 'text', description: 'text', location: 'text' });

export const LostFoundItem = mongoose.model('LostFoundItem', lostFoundItemSchema);
