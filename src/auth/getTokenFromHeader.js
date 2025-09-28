function getTokenFromHeader(headers){
    const header = headers['authorization'].split(' ');
    return header[1];
}

module.exports = {getTokenFromHeader}