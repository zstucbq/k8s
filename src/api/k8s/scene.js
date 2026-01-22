import request from '@/plugins/axios'

// 查询用户列表
export function listScene(queryForm, data) {
	return request({
		url: `api/v1/scene/page?pageNum=` + queryForm.pageNum + "&pageSize=" + queryForm.pageSize,
		method: 'post',
		data: data
	})
}
// 查询用户
export function getScene(sceneId) {
	return request({
		url: `api/v1/scene/` + sceneId,
		method: 'get',
	})
}
// 新增用户
export function addScene(data) {
	return request({
		url: 'api/v1/scene',
		method: 'post',
		data: data
	})
}
// 修改用户
export function updateScene(data) {
	return request({
		url: 'api/v1/scene',
		method: 'put',
		data: data
	})
}
// 删除用户
export function delScene(sceneId) {
	return request({
		url: 'api/v1/scene/' + sceneId,
		method: 'delete',
	})
}
