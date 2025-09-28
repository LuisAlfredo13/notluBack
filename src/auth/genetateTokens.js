const JWT = require('jsonwebtoken');

async function sign(payload,isAccessToken){
    if (isAccessToken) {
        return await JWT.sign(payload,process.env.ACCESS_SECRET,{expiresIn:process.env.EXPIRED_ACCESS})
    } else {
        return await JWT.sign(payload,process.env.REFRESH_SECRET,{expiresIn:process.env.EXPIRED_REFRESH})
    }

}

function generateAccessToken(user){
    try {
        return sign(user,true);
    } catch (err) {}
}
function generateRefreshToken(user){
    try {
        return sign(user,false);        
    } catch (error) {}
}
function verifyRefreshToken(token){
    try {
        const decode= JWT.verify(token,process.env.REFRESH_SECRET);
        return decode.user.userId;
    } catch (err) {
        if(err.name === 'TokenExpiredError'){
            console.log('El token expiro');
        }
        console.log('Error al verificar totem');
    }

}
function verifyAccessToken(token){ 
    try {
        const decode= JWT.verify(token,process.env.ACCESS_SECRET);
        return decode.user.userId;
    } catch (err) {
         if(err.name === 'TokenExpiredError'){
            console.log('El token expiro');
        }
        console.log('Error al verificar totem');
    
    }

}


module.exports = {generateAccessToken,generateRefreshToken,verifyRefreshToken,verifyAccessToken}