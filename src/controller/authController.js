const UserModel = require('../model/user.model');
const bcrypt = require('bcrypt');
const { jsonResponse } = require('../libs/jsonResponse');
const { verifyRefreshToken, verifyAccessToken } = require('../auth/verifyToken');
const { getTokenFromHeader } = require('../auth/getTokenFromHeader');
const { ACCESS_DENIED_ERROR, INTERNAL_SERVER_ERROR } = require('../auth/errors');
const Session = require('../libs/sesion');

const JWT = require('jsonwebtoken');



class AuthController {
    //NOTE: la session no puede ser estatica por que se sobreescribe . de alguna manera cada vez que se hace la solicitud para refrescar el token se crea una nueva instancia de auth controller
    constructor(){
        console.log('new instance=>');
        this.session = new Session();
        // this.user = new UserModel()
    }

    
    // static getAutContollerInstance(){
    //     console.log('noooooo la politzia');
    //     if(!this.autInstance){
    //         this.autInstance = new AuthController();
    //     }
    //     return this.autInstance
    // }
    // static getUserInstance(){
    //     if(!this.Userinstance){
    //         this.Userinstance = new UserModel();
    //     }
    //     return this.Userinstance;
    // }

    async validateUnique(column,value,fields=null){
        try{
            const User = new UserModel();
            let result = await User.validateUnique(column,value,fields);
            if(result==''){
                // puedes crear el usuario
                return false;
            }else{
                // no puedes crear el usuario
                // console.log(result);
                return true;
            }
        }catch(err){
            throw err;
        }
    }

    async saveUser(req,res){
        try {
            const {name,email,username,password} = req.body;
            
            this.passwordHash(password).then(hash=>{
                
                const user = new UserModel()
                user.createUser({
                name:name,
                email:email,
                username:username,
                password:hash
                });
            }).then(()=>{
            res.status(201).json(jsonResponse(201,{message:'Usuario creado con exito'}));

        }).catch(err=>{
            //REMOVE
            console.log('Error al encriptaar');
            res.status(400).json(jsonResponse(400,{error:'Ocurrio un error al crear el usuario'}));
        })
        
                    
        } catch (err) {
            res.json({message:'error'+err});
        } 
    }

    async passwordHash(password){
        return new Promise((resolve,reject)=>{

            bcrypt.hash(password,10,(err,hash)=>{
               if(err){
                   reject(err);
               }else{
                   resolve(hash);
               }
           })
           
        });
    }

    async passwordVerify(password,hash){
        return await bcrypt.compare(password,hash);
        
    }
    
    async auth(req,res){
       try{ 
           const {username,password} = req.body;
           const user = new UserModel();
           
           const result = await user.validateUnique('username',username);
           if(!result[0]){
                return res.status(400).json(jsonResponse(400,{
                    error:'Usuario o contraseña incorrectos'
                }));
           }
            const isValidPassword = await this.passwordVerify(password,result[0]['password']);

            
            if(!isValidPassword){
                return res.status(400).json(jsonResponse(400,{
                    error:'Usuario o contraseña incorrectos'
                }));
            }
            let role;
            if(result[0]['user_role_id'] == 1){
                role = 'admin'
            }else{
                role= 'user'
            }
            const payload = 
                {
                    user:{
                        userId:result[0]['id_user'],
                        name:result[0]['name'],
                                username:result[0]['username'],
                                role:role
                            } 
                };
                        
                    user.setUser(payload.user);
                  this.session.setU(payload.user)
                    // const accessToken = this.generateAccessToken(payload)
                    const accessToken = await user.createAccessToken(payload);
                    const refreshToken = await user.createRefreshToken(payload);
                    // console.log(user.getUser());
                    return res.header('authorization',accessToken).json(jsonResponse(200,
                        {
                            user:payload.user,
                            accessToken,
                            refreshToken
                        }
                    ));
                    
                }catch(err){
            console.log(err);
            return res.status(500).json(jsonResponse(500,{error:'Ocurrió un error en el servidor'}));
        }
    }
    
  
 validateRefreshToken(req,res,next){
        try {       
            const refreshToken = getTokenFromHeader(req.headers) 
            if(!refreshToken) return res.status(401).json(jsonResponse(401,{ACCESS_DENIED_ERROR}));


            const token = verifyRefreshToken(refreshToken);
            if(token){
                next();
            }else{
                return res.status(401).json(jsonResponse(401,
                    {
                        ACCESS_DENIED_ERROR
                    }));
            }
        } catch (error) {
            return res.status(401).json(jsonResponse(401,
                {
                    ACCESS_DENIED_ERROR
                }));
        }
    }
    validateToken(req,res,next){
        try {       
            const accessToken = getTokenFromHeader(req.headers) 
            if(!accessToken) return res.status(401).json(jsonResponse(401,{ACCESS_DENIED_ERROR}));


            const token = verifyAccessToken(accessToken);
            if(token){
                next();
            }else{
                return res.status(401).json(jsonResponse(401,
                    {
                        ACCESS_DENIED_ERROR
                    }));
            }
        } catch (error) {
            return res.status(401).json(jsonResponse(401,
                {
                    ACCESS_DENIED_ERROR
                }));
        }
    }
    

    async refreshToken(req,res){
        const refreshToken = getTokenFromHeader(req.headers);
        const dec = JWT.decode(refreshToken);
        // console.log('ooooooooooooooooooooooooooooooo');
        // console.log(dec);
        if(refreshToken){
            
            try {
                    const user=new UserModel()
                    const found = await user.getRefreshToken({user:user.getUserFromRefreshToken(refreshToken), token:refreshToken});
                    if (found == '' || found === '') {
                        res.status(401).json(jsonResponse(401,'Invalid or expired token'));
                        return;
                    }
 
                const userData = verifyRefreshToken(found[0]['token']);

                if(userData){
                    //  user = AuthController.getUserInstance();
                    const payload = {
                        user:userData.user    
        
                    }
                    const accessToken = await user.createAccessToken(payload);
                    return res.status(200).json(jsonResponse(200,{accessToken}));
                }else{
                    return res.status(401).json(jsonResponse(401,{ACCESS_DENIED_ERROR}));
                }

            } catch (err) {
                return res.status(500).json(jsonResponse(13,{INTERNAL_SERVER_ERROR}));
                
                
            }
        }
    } 

    // async getUser(req,res) {
    //     // console.log(this.session);
    //     try {
    //         const user = this.session.getU()
    //         console.log('oooo');
    //         console.log(user);
    //         // const currentUser = new UserModel()
    //         // const user = currentUser.getUser();
    //         // if(user){
    //            return res.status(200).json(jsonResponse(200,{user}));
    //         // }
    //         // return res.status(400).json(jsonResponse(400,{error:'Error al obtener usuario'}))
    //     } catch (error) {
    //         console.log(error);
    //         return res.status(400).json(jsonResponse(400,{error:'Error al obtener usuario.'}))
            
    //     }
    // }
    static getUserFromToken(headers){
        try {
            const token = getTokenFromHeader(headers)
            const user = UserModel.getUserFromAccessToken(token)
            if(!user) return null;
            return user;
        } catch (err) {
            console.log('Error usuario');
        }
    }
//TODO: Verificar que el token si expire en el tiempo indicado. ya sabes por los cambios que hice ;)
    async getUser(req,res){
        try {
            const access_token = getTokenFromHeader(req.headers);
            if(!access_token){
                return res.status(401).json(jsonResponse(401, { error: 'Acceso denegado' }));
            }
            // const userModel = new UserModel();
            const user = UserModel.getUserFromAccessToken(access_token).user;
            
            return res.status(200).json(jsonResponse(200,{user}));
        } catch (err) {
            console.log('err');
            
        }
    }

    prueba(req,res){
        res.json({message:'good'});
    }
}

module.exports = AuthController;