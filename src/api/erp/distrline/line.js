/**
 * 产品线 AIP
 */
import request from "@/utils/request.js";
function selectListPage(data){
    return request.post('/erp/api/v1/distriProductLine/selectListPage', data);
}

function saveData(data){
    return request.post('/erp/api/v1/distriProductLine/saveData', data);
}


function deleteData(id){
    return request.post('/erp/api/v1/distriProductLine/deleteData?id='+id);
}



export default {
    selectListPage,
    saveData,
    deleteData,

}