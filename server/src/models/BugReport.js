import mongoose from 'mongoose';

const BugReportSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  codeSnippet: {
    type: String,
    trim: true
  },
  errorMessage: {
    type: String,
    trim: true
  },
  aiAnalysis: {
    title: {
      type: String,
      trim: true
    },
    rootCauses: [
      {
        type: String,
        trim: true
      }
    ],
    explanation: {
      type: String,
      trim: true
    },
    debuggingSteps: [
      {
        type: String,
        trim: true
      }
    ],
    suggestedFixes: [
      {
        type: String,
        trim: true
      }
    ],
    severity: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium'
    },
    recommendations: [
      {
        type: String,
        trim: true
      }
    ],
    testCases: [
      {
        type: String,
        trim: true
      }
    ]
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed'],
    default: 'open'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

export default mongoose.model('BugReport', BugReportSchema);