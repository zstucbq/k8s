import request from '@/plugins/axios'

// 查询用户列表
export function listRelease(queryForm, data) {
	return request({
		url: `api/v1/release/page?pageNum=` + queryForm.pageNum + "&pageSize=" + queryForm.pageSize,
		method: 'post',
		data: data
	})
}
// 查询用户
export function getRelease(releaseId) {
	return request({
		url: `api/v1/release/` + releaseId,
		method: 'get',
	})
}
// 新增用户
export function addRelease(data) {
	return request({
		url: 'api/v1/release',
		method: 'post',
		data: data
	})
}
// 修改用户
export function updateRelease(data) {
	return request({
		url: 'api/v1/release',
		method: 'put',
		data: data
	})
}
// 删除用户
export function delRelease(releaseId) {
	return request({
		url: 'api/v1/release/' + releaseId,
		method: 'delete',
	})
}
