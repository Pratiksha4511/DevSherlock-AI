import express from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import BugReport from '../models/BugReport.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzeBugReport } from '../services/gemini.js';

const router = express.Router();
const allowedStatuses = ['open', 'in_progress', 'resolved', 'closed'];
const analysisRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Analysis request limit reached. Try again later.' }
});

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function sendOperationError(res, error, operation) {
  const isValidationError = error.name === 'ValidationError' || error.name === 'CastError';
  console.error(`${operation} failed (${error.name || 'Error'}).`);
  return res.status(isValidationError ? 400 : 500).json({
    message: isValidationError ? 'Invalid bug report data' : `Unable to ${operation}.`
  });
}

router.use(requireAuth);

// @route   POST /api/bugs
// @desc    Create new bug report
// @access  Private
router.post('/', async (req, res) => {
  try {
    if (!isObject(req.body)) {
      return res.status(400).json({ message: 'A JSON object is required' });
    }

    const { title, description, codeSnippet } = req.body;
    const { errorMessage } = req.body;

    if (typeof title !== 'string' || !title.trim() ||
        typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    if ((codeSnippet !== undefined && typeof codeSnippet !== 'string') ||
        (errorMessage !== undefined && typeof errorMessage !== 'string')) {
      return res.status(400).json({ message: 'Code snippet and error message must be text' });
    }

    const bug = new BugReport({
      title,
      description,
      codeSnippet: codeSnippet || '',
      errorMessage: errorMessage || '',
      owner: req.user._id
    });
    
    await bug.save();
    res.status(201).json({
      success: true,
      data: bug
    });
  } catch (error) {
    return sendOperationError(res, error, 'create bug report');
  }
});

// @route   GET /api/bugs
// @desc    Get all bug reports
// @access  Private
router.get('/', async (req, res) => {
  try {
    const bugs = await BugReport.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: bugs.length,
      data: bugs
    });
  } catch (error) {
    return sendOperationError(res, error, 'fetch bug reports');
  }
});

// @route   GET /api/bugs/:id
// @desc    Get single bug report
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid bug report ID' });
    }

    const bug = await BugReport.findOne({ _id: req.params.id, owner: req.user._id });
    if (!bug) {
      return res.status(404).json({ message: 'Bug report not found' });
    }
    res.json({
      success: true,
      data: bug
    });
  } catch (error) {
    return sendOperationError(res, error, 'fetch bug report');
  }
});

// @route   PUT /api/bugs/:id
// @desc    Update bug status
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid bug report ID' });
    }

    if (!isObject(req.body) || !allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: 'A valid bug report status is required' });
    }

    const bug = await BugReport.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { $set: { status: req.body.status } },
      { returnDocument: 'after', runValidators: true }
    );
    
    if (!bug) {
      return res.status(404).json({ message: 'Bug report not found' });
    }
    
    res.json({
      success: true,
      data: bug
    });
  } catch (error) {
    return sendOperationError(res, error, 'update bug report');
  }
});

// @route   DELETE /api/bugs/:id
// @desc    Delete bug report
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid bug report ID' });
    }

    const bug = await BugReport.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id
    });
    if (!bug) {
      return res.status(404).json({ message: 'Bug report not found' });
    }
    
    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    return sendOperationError(res, error, 'delete bug report');
  }
});

// @route   POST /api/bugs/:id/analyze
// @desc    AI analysis of bug
// @access  Private
router.post('/:id/analyze', analysisRateLimit, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid bug report ID' });
    }

    const body = req.body === undefined ? {} : req.body;
    if (!isObject(body)) {
      return res.status(400).json({ message: 'A JSON object is required' });
    }

    const bug = await BugReport.findOne({ _id: req.params.id, owner: req.user._id });
    if (!bug) {
      return res.status(404).json({ message: 'Bug report not found' });
    }
    
    const { codeSnippet, errorMessage } = body;

    if ((codeSnippet !== undefined && typeof codeSnippet !== 'string') ||
        (errorMessage !== undefined && typeof errorMessage !== 'string')) {
      return res.status(400).json({ message: 'Code snippet and error message must be text' });
    }

    const code = codeSnippet || bug.codeSnippet;
    if (!code) {
      return res.status(400).json({ message: 'No code snippet provided for analysis' });
    }

    if (code.length > 20000) {
      return res.status(413).json({ message: 'Code snippet exceeds the analysis size limit' });
    }

    let analysis;
    try {
      analysis = await analyzeBugReport({
        title: bug.title,
        description: bug.description,
        codeSnippet: code,
        errorMessage: errorMessage || bug.errorMessage
      });
    } catch (error) {
      if (error.code === 'GEMINI_NOT_CONFIGURED') {
        return res.status(503).json({ message: 'AI analysis is not configured on the server' });
      }

      const diagnosticCode = typeof error.code === 'string' && /^GEMINI_[A-Z_]+$/.test(error.code)
        ? error.code
        : 'ANALYSIS_FAILED';
      console.error('AI analysis failed.', {
        code: diagnosticCode,
        status: Number.isInteger(error.providerStatus) ? error.providerStatus : null
      });

      const providerResponses = {
        GEMINI_BILLING_REQUIRED: {
          status: 503,
          message: 'Gemini access is blocked for this Google AI project until billing is enabled. Enable billing for the project associated with GEMINI_API_KEY, then retry.'
        },
        GEMINI_KEY_INVALID: {
          status: 503,
          message: 'Google rejected GEMINI_API_KEY. Check that the key is active and its Gemini API restrictions allow this server.'
        },
        GEMINI_PERMISSION_DENIED: {
          status: 503,
          message: 'This project is not authorized to use the Gemini API. Enable the API and billing for the project associated with GEMINI_API_KEY.'
        },
        GEMINI_MODEL_UNAVAILABLE: {
          status: 503,
          message: 'The configured Gemini model is unavailable for this project. Set GEMINI_MODEL to a supported text model.'
        },
        GEMINI_RATE_LIMITED: {
          status: 429,
          message: 'Gemini rate limit reached. Retry after a short wait.'
        }
      };
      const providerResponse = providerResponses[diagnosticCode];
      if (providerResponse) {
        return res.status(providerResponse.status).json({ message: providerResponse.message });
      }

      return res.status(502).json({ message: 'AI analysis failed. Check the server configuration and retry.' });
    }

    // Update bug with analysis
    bug.aiAnalysis = analysis;
    await bug.save();
    
    res.json({
      success: true,
      data: {
        ...bug._doc,
        analysis: analysis
      }
    });
  } catch (error) {
    return sendOperationError(res, error, 'analyze bug report');
  }
});

export default router;