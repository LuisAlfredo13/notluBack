const mysql = require('mysql');

const pool = mysql.createPool({
    host: process.env.DBHOST,
    user: process.env.DBUSER,
    password: process.env.DBPASS,
    database: process.env.DATABASE,
    connectionLimit: 15,
})

module.exports = pool;