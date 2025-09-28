const express = require('express');
const router = express.Router();
const{registerValidationRulesRegister,registerValidationRulesLogin,validate} = require('../validation/userValidation')
const AuthController = require('../controller/authController');


const auth = new AuthController()
 

router.post('/api/signup',registerValidationRulesRegister,validate,auth.saveUser.bind(auth));

router.post('/api/auth',registerValidationRulesLogin,validate,auth.auth.bind(auth));
router.post('/api/refresh',auth.refreshToken); 
router.get('/api/user',auth.validateToken.bind(auth),auth.getUser)
router.get('/d',auth.validateToken.bind(auth),auth.prueba);
router.get('/test',(req,res)=>{
    //CONSOLElOG
    res.send('working')
    
})
module.exports = router; 
