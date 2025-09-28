const {body,validationResult} = require('express-validator');
const AuthController = require('../controller/authController');
const { jsonResponse } = require('../libs/jsonResponse');

// const auth = AuthController.getAutContollerInstance();
 const auth = new AuthController();
    let statusCode= 400;
const usernameExist = async (username)=>{
    try {   
        if(await auth.validateUnique('username',username,'username')){
            throw new Error('El nombre de usuario ya existe');
        }
    } catch (err) {
       statusCode = 500;
        
    }
    

}
const emailExist = async(email)=>{

    if(await auth.validateUnique('email',email,'email')){
        throw new Error('El correo electronico ya existe')
    }
}
exports.registerValidationRulesRegister=[
    body('name').trim()
    .isLength({min:4}).withMessage('El campo nombre debe tener mas de 4 caracteres')
    .notEmpty().withMessage('El nombre de usuario es requerido')
    .matches(/^[a-zA-Z\s]*$/).withMessage('Ingresa un nombre valido'),
    body('email').trim()
    .isEmail().withMessage('Ingresa un correo electronico valido')
    .notEmpty().withMessage('El correo electronico es requerido')
    .custom(emailExist),
    body('username').trim()
    .isLength({min:4}).withMessage('El capmo usuario debe tener mas de 4 caracteres')
    .notEmpty().withMessage('El nombre de usuario es requerido')
    .custom(usernameExist),
    body('password').trim()
    .isLength({min:5}).withMessage('La contraseña debe tener mas de 5 caracteres')
]

exports.registerValidationRulesLogin=[
    body('username').trim()
    .notEmpty().withMessage('El usuario es requerido'),
    body('password').trim()
    .notEmpty().withMessage('La contraseña es requerida')

]

exports.validate=(req,res,next)=>{
    const errors = validationResult(req);
    if(errors.isEmpty()){
        return next();
    }
    if(statusCode === 500){  
        res.status(500).json(jsonResponse(500,{error:'Ocurrio un error al conectar con el servidor'}));
        statusCode = 0;
        return;
    }
    return res.status(400).json({errors:errors.array()})
}