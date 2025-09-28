const mysql = require('mysql')
const test = require('./dbConfig')

class DBService{
    
    constructor(config){
        this._config = config;
        this.pool = null;
        this.connect();
    }

    static getInstance(config){
        // si esta instancia no existe
        // patron singleton
        if(!this.instance){
        // crea una nueva
            this.instance = new DBService(config);
        }
        // pero si existe la retorna
        return this.instance;
    } 
    connect(){
        this.pool = mysql.createPool(this._config);
        console.log('dbConected');
        

    }



    poolInsert(table, data) {
        return new Promise((resolve, reject) => {
            this.pool.getConnection((err, connection) => {
                if (err) {
                    reject(err);
                    return;
                }
                const keys = Object.keys(data);
                const placeholders = keys.map(() => '?').join(', ');
                const insertQuery = `INSERT INTO ${table} (${keys.join(', ')}) VALUES(${placeholders})`;

                const query = mysql.format(insertQuery, Object.values(data));
                // console.log('Executing; '+query);
                connection.query(query, (error, result) => {
                    connection.release();
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                });
            });
        });

    }
    
    poolOnlyGet(table,fields,column=null,key=null) {
        return new Promise((resolve,reject)=>{
            if(!column && !key){
                this.pool.getConnection((err,connection)=>{
                    if(err){
                        reject(err);
                        return;
                    }
                    let sql = `SELECT ${fields} FROM ${table}`;
                    console.log('ddd');
                    console.log(sql);
                    connection.query(sql,(err,result)=>{
                        connection.release();
                        if(err){
                            reject(err);
                            return;
                        }else{
                            resolve(result)
                        }
                    })

                })
                
            }else{
                this.pool.getConnection((err,connection)=>{
                    if(err){
                        reject(err);
                        return;
                    }
                    
                let sql = `SELECT ${fields} FROM ${table} WHERE ${column} = ?`;
                let query = connection.format(sql,[key]);
                    // console.log('Executing: '+query);
                    connection.query(query,[key],(err,result)=>{
                        connection.release();
                        if(err){
                            reject(err);
                        }else{
                            resolve(result);
                        }
                    })
                })
            }
        });
    }

pool(username){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return;
            }

            let sql = 'CALL getUser(?)';
            let query = mysql.format(sql,[username]);

            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    reject(err)
                }else{
                    resolve(result);
                }

            })
        })
    })
}

poolCreateNote(data){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return;
            }

            let sql = 'CALL createNote(?,?,?,?,?)';
            let query = mysql.format(sql,data);
            console.log(data);
            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    reject(err);
                    return;
                }else{
                    resolve(result);
                }
            })
        })
    })
}

getNotes(key,userId,category){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return;
            }
            let sql = 'CALL getNotes(?,?,?)';
            let query = mysql.format(sql,[key,userId,category]);
            console.log(query);

            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    reject(err);
                    return;
                }else{
                    resolve(result[0]);
                }
            })
        })
    })
}
 
getNote(key,userId){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return;
            }
            let sql = 'CALL getNote(?,?)';
            let query = mysql.format(sql,[key,userId]);

            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    reject(err);
                    return;
                }else{
                    resolve(result[0]);
                }
            })
        })
    })
}
poolDelete(table,column,key,foreign){
    return new Promise((resolve, reject) => {
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return;
            }
            let sql = `DELETE FROM ${table} WHERE ${column} = ? AND note_user_id = ${foreign}`;
            let query = mysql.format(sql,[key]);
            connection.query(query,(err,result)=>{
                connection.release();

                if(err){
                    reject(err);
                    return;
                }else{
                    resolve(result);
                }
            })
        })
    });
}

deleteNote(userId,noteId){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                return reject(err);
            }
            let sql = 'CALL deleteNote(?,?)';
            connection.query(sql,[userId,noteId],(err,result)=>{
                connection.release()
                if(err){
                    return reject(err)
                }else{
                    return resolve(result);
                }
            })
        })
    })
}

poolUpdate(table,fieldValue,column, key, foreignColumn=null,foreignValue=null){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return;
            }
           

            let keys = Object.keys(fieldValue);

            let columnValue =[]
            keys.forEach(key => {
                 columnValue.push(key+'=\''+fieldValue[key]+'\'')
                
            });
            let sql;
            let query;
            if(!foreignColumn && !fieldValue){

                sql = `UPDATE ${table} SET ${columnValue} WHERE ${column} = ? AND ${foreignColumn} = ?`;
                query = mysql.format(sql,[key,foreignValue]);
            }else{
                sql = `UPDATE ${table} SET ${columnValue} WHERE ${column} = ?`;
                query = mysql.format(sql,[key]);
            }
            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    resolve(err);
                    return;
                }else{
                    if(result['affectedRows']===1){
                        resolve(true);
                    }else{
                        resolve(false);
                    };
                }
            })
            
        })
    })
}   


saveToken(data){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return;
            }

            let sql = 'CALL saveToken(?,?)';
            let query = mysql.format(sql,[data.user,data.token]);

            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    reject(err);
                    return;
                }else{
                    resolve(result);
                }
            })
        })
    })
}

getToken(data){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return;
            }

            let sql = 'CALL getRefreshToken(?,?)';
            let query = mysql.format(sql,[data.user,data.token]);
            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    reject(err);
                    return;
                }else{
                    resolve(result[0]);

                }
            })
        })
    })

}
countNotes(idUser){
    //CONSOLElOG
    console.log('dddsfsadfas');
    console.log(idUser);
    
    try {
        return new Promise((resolve,reject)=>{
            this.pool.getConnection((err,connection)=>{
                if(err){
                    return reject(err);
                }
                let sql = 'CALL countNotes(?)';
                let query = mysql.format(sql,[idUser]);
                connection.query(query,(err,result)=>{
                    connection.release();
                    if(err){
                        return reject(err);
                    }else{
                        return resolve(result);
                    }
                })
            })
        })
    } catch (error) {
        throw new Error('Ocurrio un error al consultar los datos');
    }
}
getCategories(user_id){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                reject(err);
                return
            }

            const sql='Call getCategories(?)';
            let query=mysql.format(sql,[user_id]);
            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    return reject(err);
                }else{
                    return resolve(result[0]);
                }
            })
        })
    })
}
getDescriptionByUser(description, id_user){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                return reject(err);   
            }
            const sql = 'Call ValidateDescription(?,?)';
            let query = mysql.format(sql,[id_user,description]);
            connection.query(query,(err,result)=>{
                connection.release();
                if(err){
                    return reject(err);
                }else{
                    return resolve(result);
                }
            })
        })
    })
}

saveCategory(user,category,color){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                return reject(err);
            }
            const sql = 'CALL saveCategory(?,?,?)';
            let query = mysql.format(sql,[user,category,color]);
            connection.query(query,(err,result)=>{
                connection.release();
                if(err){

                    return reject(err);
                }else{
                    return resolve(result);
                    // if(result['affectedRows']===1){
                    //     return resolve(true);
                    // }else{
                    //     return resolve(false);
                    // }
                }
            })
        })
    })
}
getCategory(id){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                return reject(err);
            }
            let sql = 'SELECT * FROM category WHERE id_category = ?';

            connection.query(sql,id,(err,result)=>{
                connection.release();
                if(err){
                    return reject(err);
                }else{
                    return resolve(result)
                }
            })
        })
    })
}

updateCategory(id_category,data){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                return reject(err);
            }
            let sql = `UPDATE category SET name=?,color=? WHERE id_category = ? AND user_id = ?`;
            connection.query(sql,[data.categoryName,data.categoryColor,id_category,data.userId],(err,result)=>{
                connection.release();
                if(err){
                    return reject(err);
                    //CONSOLElOG
                    console.log('error');
                    
                }else{
                    //CONSOLElOG
                    console.log('si');
                    
                    return resolve(result);
                }
            })
        })
    })
}

deleteCategory(id_category){
    return new Promise((resolve,reject)=>{
        this.pool.getConnection((err,connection)=>{
            if(err){
                return reject(err);
            }
            let sql = `DELETE FROM category WHERE id_category = ?`;
            connection.query(sql,id_category,(err,result)=>{
                connection.release();
                if(err){
                    return reject(err);

                    
                }else{
                    //CONSOLElOG
                    console.log('si');
                    
                    return resolve(result);
                }
            })
        })
    })
}
}

module.exports = DBService;