const AuthController = require('./authController');
const NoteModel = require('../model/note.model');
const CategoryModel = require('../model/category.model');
const { jsonResponse } = require('../libs/jsonResponse');
const Session = require('../libs/sesion');

class NoteController {
    constructor(){
        
    }
    getUserRequest(req,res,next){
        try{

            const user = AuthController.getUserFromToken(req.headers);

            if(!user){
                     return res.status(401).json(jsonResponse(401,{
                        error:'Error al encontrar al usuario'
                    }));
            }
    
            req.user = user.user;
            next();
        }catch(err){
            console.log('ERROR AL OBTENER USUARIO');
            console.log(err);
        }
    }
    static getCategoryInstance(){
        if(!this.categoryInstance){
            this.categoryInstance = new CategoryModel(); 
        }
        return this.categoryInstance;
    }

    static getNoteInstance(){
        if(!this.noteInstance){
            this.noteInstance = new NoteModel();
        }
        return this.noteInstance;
    }
    static getNoteControllerInstance(){
        if(!this.noteControllerInstance){
            this.noteControllerInstance = new NoteController();
        }
        return this.noteControllerInstance;
    }

    async saveNote(req,res){
        try {
            const note =  new NoteModel();

            const {keyword,content,description,categoryId}=req.body;
            const user = req.user;
            console.log(user);
            const result = await note.createNote([keyword,content,description,user.userId,categoryId]).then(resp=>{
                if(!resp){
                    res.status(409).json({message:'Esta descripción ya existe en la base de datos'});
                    return;
                }else{
                    res.status(200).json(jsonResponse(201,{message:'La nota se guardo correctamente'}));
                }
            }).catch(err=>{
                res.status(501).json({message:'Ha ocurrido un error'})
            });

        } catch (err) {
            res.json({message:'ocurrió un error'})
        }
    }
    // async getCategories(req,res){
    //     try{
    //         const category =  NoteController.getCategoryInstance();

    //         const result = await category.getCategories();
    //         if(result == ''){
    //             res.status(500).json({message:'Ha ocurrido un error al conectar con el servidor'});
    //         }else{
               
    //             res.json(result);
    //         }
    //     }catch(err){
    //         console.log('Ocurrio un error');
    //     }
    // }

    async validateUniqueDescription (description,userId){
        const note =new NoteModel();
        let [rows] = await note.validateUniqueNote(description,userId);

        if(!rows.length >0){
            return false;
        }else{
            return true;
        }

    }

    async getNotes(req,res){
        const {category,keyword} = req.body;
        let categoryValue;
        // let note = NoteController.getNoteInstance();
        let note = new NoteModel()
        if(category == '' | category==null){
            categoryValue = null;
        }else{
            categoryValue = category
        }
        try{//REFACTOR
            //NOTE: usar el middlewere getUser Request para pasar directamente el usuario a la funcion como en este caso
            const user = req.user;
            if(!user) return res.status(400).json({error:'Ha ocurrido un error con el usuario'})
            await note.getNotes(keyword,user.userId,categoryValue).then(result=>{
                if(result==''){
                    res.json(jsonResponse(200,{message:'No se encuentran coincidencias'}));
                    
                }else{
                    
                    res.json(jsonResponse(200,{note:result}));
                }
                
            }).catch(err=>{
                console.log(err);
                res.status(400).json({error:'Ha ocurrido un error en el servidor'})
                return;
            })
        }catch(err){
            console.log(err);
            return res.status(400).json(jsonResponse(13,{error:'Ocurrio un error '}));

        }
    }

    async deleteNote(req,res){
        try {
            const noteId=req.params.noteId;
            const note = new NoteModel();
            const user = req.user;
            if(!user){
                return res.status(400).json(jsonResponse(400,{error:'Ocurrió un error al obtener el usuario'}))
            }
            const result = await note.deleteNote(noteId,user.userId);
            //CONSOLElOG
            //CONSOLElOG
            console.log('aaaa');
            
            console.log();
            
            //antes
            // const result = await note.deleteNote(noteId,AuthController.getUserInstance()._user.userId);
            if(result[0][0].affected==1){
                return res.status(204).json({message:'Dato eliminado con éxito'});
            }else{
                return res.status(409).json(jsonResponse(409,{error:'No se elimino ningún dato'}))
            }
        } catch (err) {
            return res.status(500).json(jsonResponse(13,{error:'Ocurrió un error '}));

        }
    }

    async updateNote(req,res){
        const noteId = req.params.noteId;
        
        const {fields} = req.body;
        const user = req.user;
        if(!user){
            return res.status(400).json(jsonResponse(400,{error:'Error al obtener el usuario'}))
        }
        const note = new NoteModel();
        try {
            await note.updateNote(fields,noteId,user.userId).then(result=>{
                (result)?res.status(202).json():res.status(501).json({message:'Ocurrió un error al actualizar'});
            
            }).catch(err=>{
                // console.log(err);
                res.status(409).json(jsonResponse(409,{error:'Ocurrio un error al actualizar la nota'}))
            })
        } catch (err) {
            return res.status(500).json(jsonResponse(13,{error:'Ocurrio un error '}));

        }
    }

    async getNote(req,res){
        try{
            const noteId = req.params.noteId;
            let note = new NoteModel();
            const user =req.user;
         
            await note.getNote(noteId,user.userId).then(result=>{ 
                if(result[0]=='' || result==''){
                    res.json({message:'No se encuentran coincidencias'});
                    
                }else{
                    
                    res.json(jsonResponse(200,{note:result[0]}));
                }
                
            }).catch(err=>{
                res.status(500).json({message:'Ha ocurrido un error en el servidor'})
            })
        }catch(err){
            return res.status(500).json(jsonResponse(13,{error:'Ocurrio un error '}));


        }
    }
    async countNotes(req,res){
        try {
            const {idUser} = req.body;

            const note = NoteController.getNoteInstance();
            const result = await note.countNotes(idUser);
            //CONSOLElOG
            console.log('fffff');
            console.log(idUser);
            console.log(result);
            if (result[0][0] ==0) {
                return res.status(400).json(jsonResponse(400,{notes:0}))
            } else {
                const array = result.map(item =>item.notes);
                const notes = Object.values(array).toString();
                return res.status(200).json(jsonResponse(200,{notes: result[0][0].notes}));
            }
        } catch (err) {
            return res.status(500).json(jsonResponse(500,{error:'ocurrió un error interno'}))
        }
    }
    async getCategories(req,res){
        try {
            const user = req.user;
            const categoryModel = new CategoryModel();
            const result = await categoryModel.getCategories(user.userId);
            if (result == '' ) {
                return res.status(204).json(jsonResponse(204,{message:'No hay categorías para mostrar'}))
                
            }else{
                return res.status(200).json(jsonResponse(200,{result}))
                
            }
        } catch (err) {
            //REMOVE
            console.log(err);
            return res.status(500).json(jsonResponse(500,{error:'ocurrió un error interno'}))
            
        }
        
    }
    async getCategory(req,res){
        //CONSOLElOG
        console.log('caaaaaaa');
        
        if(!req.params.categoryId){
            return res.status(400).json(jsonResponse(400,{error:'Datos incompletos'}))
        }
        const category = new CategoryModel();
        const categoryId = req.params.categoryId;
        const result = await category.getCategory(categoryId);
        if (result == '' ) {
                return res.status(204).json(jsonResponse(204,{message:'No se encontró la categoría'}))
                
            }else{
                return res.status(200).json(jsonResponse(200,{result}))
                
            }
    }
    async saveCategory(req,res){
        try {
            const {categoryName,categoryColor} = req.body;
            if(categoryName !== '' && categoryColor !== '' ){
                const user =req.user;
                const category = new CategoryModel();
               category.saveCategory(user.userId,categoryName,categoryColor).then(response=>{
                    if(!response){
                        return res.status(400).json(jsonResponse(400,{error:'ocurrió un error al guardar la categoría'}))
                    }else{
                        return res.status(201).json(jsonResponse(201,{error:'Categoría guardada con éxito'}))

                    }
                })
            }
        } catch (err) {
            console.log(err );
        }
    }
    async updateCategory(req,res){
        try {
            const {categoryName,categoryColor} = req.body;
            if(!req.params.categoryId || !categoryColor || !categoryName){
                return res.status(400).json(jsonResponse(400,{error:'No se pudo obtener la categoría inténtalo de nuevo'}))
            }
            const categoryId = req.params.categoryId;
            const category = new CategoryModel();
            const user = req.user
            const result =  await category.updateCategory(categoryId,{categoryName:categoryName,categoryColor:categoryColor,userId:user.userId});
            if(!result){
                return res.status(500).json(jsonResponse(500,{error:'Algo salio mal :('}))
            }
            return res.status(202).json(jsonResponse(202,{success:'Categoría actualizada con éxito'}))
        } catch (err) {
            //CONSOLElOG
            console.log('Ocurrió un error al actualizar la categoría');
            
        }
        
        
    }
    async deleteCategory(req,res){
        try {
            if(!req.params.categoryId){
                return res.status(400).json(jsonResponse(400,{error:'No se pudo obtener la categoría inténtalo de nuevo'}))
            }
            const idCategory = req.params.categoryId;
            const category = new CategoryModel();
            const result = await category.deleteCategory(idCategory);
            if(result['affectedRows']==1){
                    return res.status(204).json({message:'Dato eliminado con éxito'});
            }else{
                return res.status(409).json(jsonResponse(409,{error:'No se elimino ningún dato'}))
            }
            
        } catch (err) {
            //CONSOLElOG
            console.log('Error en el controlador al eliminar categoría');
            
        }
    }
}

module.exports=NoteController;