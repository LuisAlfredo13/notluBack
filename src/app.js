const cors = require('corss');
const express = require('express');
const dotenv = require('dotenv');
const DBService = require('./model/DBService');
const authRoute = require('./rutes/authRoute')
const noteRoute = require('./rutes/noteRoute');


const app = express();



app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors());
dotenv.config({path:'../.env'});
const pool = DBService.getInstance({
    host: process.env.DBHOST,
    user: process.env.DBUSER,
    password: process.env.DBPASS,
    database: process.env.DATABASE,
    connectionLimit:15,
    
});



app.use(authRoute);
app.use(noteRoute);

app.listen(3000,()=>{
    console.log('server running');
})
//RESOURCE https://neumorphism.io/#e0e0e0 recursos de ui 
//RESOURCE https://uiverse.io/JkHuger/warm-panther-74 todo checked list
//SCALE Todo function: que permita lista de elementos que se puedan tachar
// NOTE: CONECTARTE A LA API DE UUID GENERATOR COMO ADICIÓN

global.dbPool = pool;
