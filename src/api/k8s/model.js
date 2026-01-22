import request from '@/plugins/axios'

// 查询用户列表
export function listModel(queryForm, data) {
	return request({
		url: `api/v1/model/page?pageNum=` + queryForm.pageNum + "&pageSize=" + queryForm.pageSize,
		method: 'post',
		data: data
	})
}
// 查询用户
export function getModel(modelId) {
	return request({
		url: `api/v1/model/` + modelId,
		method: 'get',
	})
}
// 新增用户
export function addModel(data) {
	return request({
		url: 'api/v1/model',
		method: 'post',
		data: data
	})
}
// 修改用户
export function updateModel(data) {
	return request({
		url: 'api/v1/model',
		method: 'put',
		data: data
	})
}
// 删除用户
export function delModel(modelId) {
	return request({
		url: 'api/v1/model/' + modelId,
		method: 'delete',
	})
}
