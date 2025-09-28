const DBService = require('./DBService');
class NoteModel{
    constructor(){
        this._pool = DBService.getInstance();
    }
    
    async createNote(data){
        try {
            return await this._pool.poolCreateNote(data);
        } catch (err) {
            console.log(err);
            console.log('ocurrió un error al crear la nota ');
        }
    }

async validateUniqueNote(description,user){
    try {
        return await this._pool.getDescriptionByUser(description,user);
    } catch (err) {
        console.log('Error al obtener datos ERR_NM_VDU');

        throw new Error('Ocurrió un error al obtener los datos ')
    }
}

//REMOVE
   async validateUniqueNot_e(column,value,fields = null){
        try{
            if(fields!==null){
                return await this._pool.poolOnlyGet('note',fields,column,value);

            }else{
                return await this._pool.poolOnlyGet('user','*',column,value);
            }
        
        }catch(err){
            console.log('Error al obtener datos ERR_NM_VDU');
        }
    }
    async countNotes(idUser){
        try {
            return await this._pool.countNotes(idUser);
        } catch (err) {
            throw new Error('ERR_MDL_NT');
        }
    }

    async getNotes(key,userId,category){
        
        if(category===null){
            category='todo';
        }
        try {
            
            return await this._pool.getNotes(key,userId,category);
        } catch (err) {
            //REMOVE
            console.log(err);
            console.log('ERR_NM_GN');
        }
    }

    async getNote(key,userId){
        try {
            
            return await this._pool.getNote(key,userId);
        } catch (err) {
            console.log('ERR_NM_GON');
        }
    }

    async deleteNote(noteId,userId){
        try{
            return await this._pool.deleteNote(userId,noteId);
        }catch(err){
            console.log('ERR_NM_DLN');
            //REMOVE
            console.log(err); 
        }
    }

    async updateNote(fieldValue,key,userId){
        try {
            return await this._pool.poolUpdate('note',fieldValue,'id_note',key,'note_user_id',userId);
        } catch (err) {
            console.log('ERR_NM_UPN');;
        }
    }
    async getCategories(user_id){
        try {
            return await this._pool.getCategories(user_id);
        } catch (err) {
            
        }
    }
}

module.exports=NoteModel;