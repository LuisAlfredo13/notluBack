
const { generateAccessToken, generateRefreshToken,verifyRefreshToken } = require('../auth/genetateTokens');
const { verifyAccessToken } = require('../auth/verifyToken');
const DBServices = require('./DBService');
// const DBService = DBServices.getInstance();
// const DBService = require('./DBService');
// const instanceDb = DBService.getInstance();
const instanceDb = global.dbPool;
// console.log(DBService);
class UserModel{
    constructor(){
        this._user;
        this._pool = DBServices.getInstance();
    }

    async createAccessToken(user){
        return generateAccessToken(user);
    }
    async createRefreshToken(data){
        const refreshToken = await generateRefreshToken(data);  


        try{
            await this._pool.saveToken({user:data.user.userId,token:refreshToken});
            return refreshToken;
        }catch(err){
            //REMOVE
            console.log(err)
            console.log('ERR_GENERATE_TK');
        }
    }
    async getRefreshToken(data){
        try {
            return await this._pool.getToken(data);
        } catch (err) {
            console.log('ERR_UM_GT_TK');
        }
    }
    async createUser(data){
        try{
            return await instanceDb.poolInsert('user',data);


        }catch(err){
            console.log('Error al insertar los datos ');
            throw err;
        }
    }

    async validateUnique(column,value,fields = null){
        try{
            if(fields!==null){
                return await this._pool.poolOnlyGet('user',fields,column,value);

            }else{
                console.log(instanceDb);
                return await this._pool.poolOnlyGet('user','*',column,value);
            }

        }catch(err){
            return;
        }
    }
    //NOTE: completar esta parte de actualizar usuario
    updateUser(){
        //REMOVE
        console.log('hola');
    }

    deleteUser(){

    }


    async setUser(user){
        try{
            // const result = await instanceDb.poolGetUser(user);
            // const obj= result[0][0];
            // this._user =
            // {
            //     userId:obj['userId'],
            //     name:obj['name'],
            //     email:obj['email'],
            //     username:obj['username'],
            //     role:obj['role']
            // };
            this._user = user
        }catch(err){
            //REMOVE
            console.log(err);
            console.log('Ocurrió un error:: ERR_UM_GT');
        }
    }
    getUser(){
        return this._user;
    }
    getUserInfo(){

    }
    static getUserFromAccessToken(token){
        try{
        

            const user = verifyAccessToken(token)

            return user;
        }catch(err){
            console.log(err);
            console.log('Ocurrió un error al obtener el token AATFH');
            // console.log(err);
        }
    }
    getUserFromRefreshToken(token){
        try{
            
            const user = verifyRefreshToken(token)
            return user;
        }catch(err){
            console.log(err);
            console.log('Ocurrió un error al obtener el token RRTFH');
            return
            // console.log(err);
        }
    }
}

module.exports=UserModel; 