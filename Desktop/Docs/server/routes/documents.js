const express = require('express');
const Document = require('../models/Document');
const User = require('../models/User');
const { auth, requirePermission } = require('../middleware/auth');

const router = express.Router();

// Create new document
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, tags, isPublic } = req.body;

    const document = new Document({
      title: title || 'Untitled Document',
      content: content || '',
      owner: req.user._id,
      tags: tags || [],
      isPublic: isPublic || false,
      lastModifiedBy: req.user._id
    });

    await document.save();

    // Add document to user's documents
    await User.findByIdAndUpdate(req.user._id, {
      $push: { documents: document._id }
    });

    res.status(201).json({ document });
  } catch (error) {
    console.error('Document creation error:', error);
    res.status(500).json({ error: 'Server error creating document' });
  }
});

// Get all documents for current user
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, sort = 'lastModified' } = req.query;
    const skip = (page - 1) * limit;

    let query = {
      $or: [
        { owner: req.user._id },
        { 'collaborators.user': req.user._id }
      ]
    };

    if (search) {
      query.$and = [{
        $text: { $search: search }
      }];
    }

    const sortOptions = {};
    sortOptions[sort] = -1;

    const documents = await Document.find(query)
      .populate('owner', 'username email avatar')
      .populate('collaborators.user', 'username email avatar')
      .populate('lastModifiedBy', 'username email avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Document.countDocuments(query);

    res.json({
      documents,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasMore: skip + documents.length < total
      }
    });
  } catch (error) {
    console.error('Document fetch error:', error);
    res.status(500).json({ error: 'Server error fetching documents' });
  }
});

// Get single document
router.get('/:documentId', auth, requirePermission('read'), async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId)
      .populate('owner', 'username email avatar')
      .populate('collaborators.user', 'username email avatar')
      .populate('lastModifiedBy', 'username email avatar')
      .populate('activeUsers.user', 'username email avatar')
      .populate('versions.createdBy', 'username email avatar');

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({ document });
  } catch (error) {
    console.error('Document fetch error:', error);
    res.status(500).json({ error: 'Server error fetching document' });
  }
});

// Update document
router.put('/:documentId', auth, requirePermission('write'), async (req, res) => {
  try {
    const { title, content, tags, isPublic } = req.body;
    const updates = {};

    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (tags !== undefined) updates.tags = tags;
    if (isPublic !== undefined) updates.isPublic = isPublic;

    updates.lastModifiedBy = req.user._id;

    const document = await Document.findByIdAndUpdate(
      req.params.documentId,
      updates,
      { new: true, runValidators: true }
    )
    .populate('owner', 'username email avatar')
    .populate('collaborators.user', 'username email avatar')
    .populate('lastModifiedBy', 'username email avatar');

    res.json({ document });
  } catch (error) {
    console.error('Document update error:', error);
    res.status(500).json({ error: 'Server error updating document' });
  }
});

// Delete document
router.delete('/:documentId', auth, requirePermission('admin'), async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId);
    
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    await Document.findByIdAndDelete(req.params.documentId);

    // Remove document from user's documents
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { documents: req.params.documentId }
    });

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Document deletion error:', error);
    res.status(500).json({ error: 'Server error deleting document' });
  }
});

// Add collaborator
router.post('/:documentId/collaborators', auth, requirePermission('admin'), async (req, res) => {
  try {
    const { userId, permission = 'read' } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await req.document.addCollaborator(userId, permission);

    const updatedDocument = await Document.findById(req.params.documentId)
      .populate('owner', 'username email avatar')
      .populate('collaborators.user', 'username email avatar');

    res.json({ document: updatedDocument });
  } catch (error) {
    console.error('Add collaborator error:', error);
    res.status(500).json({ error: 'Server error adding collaborator' });
  }
});

// Remove collaborator
router.delete('/:documentId/collaborators/:userId', auth, requirePermission('admin'), async (req, res) => {
  try {
    await req.document.removeCollaborator(req.params.userId);

    const updatedDocument = await Document.findById(req.params.documentId)
      .populate('owner', 'username email avatar')
      .populate('collaborators.user', 'username email avatar');

    res.json({ document: updatedDocument });
  } catch (error) {
    console.error('Remove collaborator error:', error);
    res.status(500).json({ error: 'Server error removing collaborator' });
  }
});

// Get document versions
router.get('/:documentId/versions', auth, requirePermission('read'), async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId)
      .populate('versions.createdBy', 'username email avatar');

    res.json({ versions: document.versions });
  } catch (error) {
    console.error('Version fetch error:', error);
    res.status(500).json({ error: 'Server error fetching versions' });
  }
});

// Rollback to specific version
router.post('/:documentId/rollback/:version', auth, requirePermission('write'), async (req, res) => {
  try {
    const versionNumber = parseInt(req.params.version);
    
    await req.document.rollbackToVersion(versionNumber, req.user._id);

    const updatedDocument = await Document.findById(req.params.documentId)
      .populate('owner', 'username email avatar')
      .populate('collaborators.user', 'username email avatar')
      .populate('lastModifiedBy', 'username email avatar');

    res.json({ document: updatedDocument });
  } catch (error) {
    console.error('Rollback error:', error);
    if (error.message === 'Version not found') {
      return res.status(404).json({ error: 'Version not found' });
    }
    res.status(500).json({ error: 'Server error rolling back document' });
  }
});

// Search documents
router.get('/search/public', async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    if (!q || q.length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const query = {
      isPublic: true,
      $text: { $search: q }
    };

    const documents = await Document.find(query)
      .populate('owner', 'username email avatar')
      .sort({ score: { $meta: 'textScore' } })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Document.countDocuments(query);

    res.json({
      documents,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasMore: skip + documents.length < total
      }
    });
  } catch (error) {
    console.error('Document search error:', error);
    res.status(500).json({ error: 'Server error searching documents' });
  }
});

module.exports = router; 