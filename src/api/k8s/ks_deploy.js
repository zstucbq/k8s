import request from '@/plugins/axios'

// 查询用户列表
export function listBase(queryForm, data) {
	return request({
		url: `api/v1/ks_deploy/page?pageNum=` + queryForm.pageNum + "&pageSize=" + queryForm.pageSize,
		method: 'post',
		data: data
	})
}
// 查询用户
export function getBase(baseId) {
	return request({
		url: `api/v1/ks_deploy/` + baseId,
		method: 'get',
	})
}
// 新增用户
export function addBase(data) {
	return request({
		url: 'api/v1/ks_deploy',
		method: 'post',
		data: data
	})
}
// 修改用户
export function updateBase(data) {
	return request({
		url: 'api/v1/ks_deploy',
		method: 'put',
		data: data
	})
}
// 删除用户
export function delBase(baseId) {
	return request({
		url: 'api/v1/ks_deploy/' + baseId,
		method: 'delete',
	})
}
