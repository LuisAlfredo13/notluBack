const DBService = require("./DBService");

class CategoryModel{
    constructor(){
        this._pool = DBService.getInstance();

    }

    async getCategories(user_id){
        try {
            return await this._pool.getCategories(user_id);
        } catch (err) {
            
        }
    }
    async getCategory(categoryId){
        try {
            return await this._pool.getCategory(categoryId)
        } catch (err) {
            //CONSOLElOG
            console.log('Error al obtener la categoría');
            
        }
    }
    async updateCategory(id_category,data){
        try {
           return await this._pool.updateCategory(id_category,data) ;
        } catch (err) {
            //CONSOLElOG
            console.log('Error al actualizar categoría');
            
        }
    }
        async deleteCategory(id_category){
        try {
           return await this._pool.deleteCategory(id_category) ;
        } catch (err) {
            //CONSOLElOG
            console.log('Error al eliminar categoría');
            
        }
    }
    async saveCategory(user_id,categoryName,categoryColor){
        try {
            const a = await this._pool.saveCategory(user_id,categoryName,categoryColor);
            console.log('ssss');
            console.log(a);
            return a;
        } catch (err) {
            //REMOVE 
            console.log('ERR_CM_SC- '+err);
            console.log(err);
        }
    }
}

module.exports = CategoryModel;