const JWT = require('jsonwebtoken');

 function  verifyRefreshToken(token){
    return  JWT.verify(token,process.env.REFRESH_SECRET);
}
 function verifyAccessToken(token){
    return  JWT.verify(token,process.env.ACCESS_SECRET);
}

module.exports = {verifyRefreshToken,verifyAccessToken};