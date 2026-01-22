import request from '@/plugins/axios'

export default {
	// 获取信息
	axiosGet(url, data) {
		return request({
			url: url,
			method: 'get',
			data: data
		})
	},
	// 新增信息
	axiosPost(url, data) {
		return request({
			url: url,
			method: 'post',
			data: data
		})
	},
	// 修改信息
	axiosPut(url, data) {
		return request({
			url: url,
			method: 'put',
			data: data
		})
	},
	// 删除信息
	axiosDelete(url) {
		return request({
			url: url,
			method: 'delete',
		})
	}
}