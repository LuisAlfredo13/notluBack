const express = require('express');
const noteRouter = express.Router();
const AuthController = require('../controller/authController');
const NoteController = require('../controller/noteController');
const {
    validate,
    validateUpdate,
    saveNoteRegisterRules,
    getNotesRules,
    deleteNoteRules,
    updateNoteRules
} = require('../validation/noteValidation');

// const note = NoteController.getNoteControllerInstance();
const note = new NoteController()
// const auth = AuthController.getAutContollerInstance();
const auth = new AuthController();

noteRouter.post('/api/save-note',note.getUserRequest,saveNoteRegisterRules,validate,auth.validateToken.bind(auth),note.saveNote);
 
// noteRouter.get('/categories',auth.validateToken.bind(auth),note.getCategories.bind(note));

noteRouter.post('/api/get-notes',getNotesRules,validate,auth.validateToken.bind(auth),note.getUserRequest,note.getNotes);
noteRouter.post('/api/count-notes',auth.validateToken.bind(auth),note.countNotes);
noteRouter.get('/api/get-note/:noteId',auth.validateToken.bind(auth),note.getUserRequest,note.getNote);
 
noteRouter.delete('/api/delete-note/:noteId',note.getUserRequest,deleteNoteRules,validate,auth.validateToken.bind(auth),note.deleteNote);

noteRouter.patch('/api/update-note/:noteId',note.getUserRequest, updateNoteRules,validate, auth.validateToken.bind(auth),note.updateNote);

noteRouter.get('/api/get-categories', auth.validateToken.bind(auth),note.getUserRequest,note.getCategories);  
noteRouter.get('/api/get-category/:categoryId', auth.validateToken.bind(auth),note.getUserRequest,note.getCategory);  
noteRouter.post('/api/save-category', auth.validateToken.bind(auth), note.getUserRequest,note.saveCategory);
noteRouter.patch('/api/update-category/:categoryId', auth.validateToken.bind(auth), note.getUserRequest,note.updateCategory);
noteRouter.delete('/api/delete-category/:categoryId', auth.validateToken.bind(auth), note.getUserRequest,note.deleteCategory);

module.exports = noteRouter;