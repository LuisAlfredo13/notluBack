const {param,check,body,validationResult} = require('express-validator');
const NoteController = require('../controller/noteController');


const note = new NoteController();
const validateUniqueDescription = async (description,{req})=>{       
        if(await note.validateUniqueDescription(description,req.user.userId)){
            throw new Error('Esta descripción ya se encuentra registrada')
        }
        
}


exports.saveNoteRegisterRules = [
    body('keyword').trim()
    .notEmpty().withMessage('La palabra clave es requerida'),
    body('content').trim()
    .notEmpty().withMessage('El contenido de la nota es requerido'),
    body('description').trim()
    .notEmpty().withMessage('El campo descripción es requerido')
    .custom(validateUniqueDescription),
    body('categoryId').trim()
    .notEmpty().withMessage('Selecciona una categoría valida')
];

exports.getNotesRules=[
    body('keyword').notEmpty().withMessage('Ingresa una palabra para buscar')
];

exports.deleteNoteRules=[
    param('noteId').isInt().withMessage('El parámetro id debe ser un numero entero')
    .exists().withMessage('El parámetro id es necesario para continuar')
],
exports.updateNoteRules=[
    param('noteId').notEmpty().withMessage('El parámetro id es requerido'),
    check('fields').custom(objeto=>{
        const clavesPermitidas = ['keyword','content','description'];

        for(const clave in objeto){
            if(clavesPermitidas.includes(clave)==false){
                throw new Error('Esta clave no esta permitida: '+clave);
            }
        }
        return true;
    })

]

exports.validate=(req,res,next)=>{
    const errors = validationResult(req);
    if(errors.isEmpty()){
        return next();
    }
    return res.status(400).json({errors:errors.array().filter(error=> error.value = 'clave no contemplada')})
}
