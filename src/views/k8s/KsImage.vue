<template>
    <div class="ve_container">
        <!-- 搜索 -->
        <el-form ref="queryForm" :inline="true" :model="queryParams">
            <el-form-item label="名称" prop="name">
                <el-input clearable v-model="queryParams.name" placeholder="请输入名称"></el-input>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="handleQuery(queryParams, getDataList)">
                    搜索
                </el-button>
                <el-button @click="resetQuery(queryParams, getDataList)">
                    重置
                </el-button>
            </el-form-item>
        </el-form>

        <!-- 列表 -->
        <ve-table :table="{
            data: tableData,
            onSelectionChange: (val) => handleSelectionChange(val)
        }" :pagination="{
    onSizeChange: (val) =>
        handleSizeChange(val, tablePage, getDataList),
    onCurrentChange: (val) =>
        handleCurrentChange(val, tablePage, getDataList),
    page: tablePage.pageNum,
    limit: tablePage.pageSize,
    total: total,
}">
            <template #tool_bar>
                <el-row :gutter="10" class="mb8">
                    <el-col :span="1.5">
                        <el-button type="primary" plain @click="handleAdd">
                            <el-icon>
                                <Plus />
                            </el-icon>
                            上传镜像
                        </el-button>
                    </el-col>
                </el-row>
            </template>
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column prop="name" label="镜像仓库名称" width="200"></el-table-column>
            <el-table-column prop="imagename" label="镜像名称" width="200"></el-table-column>
            <el-table-column prop="tagname" label="镜像tag" width="200"></el-table-column>
            <el-table-column prop="projectname" label="项目名称" width="200"></el-table-column>
            <el-table-column prop="description" label="描述" width="200"></el-table-column>
            <el-table-column prop="star_count" label="启动次数" width="200"></el-table-column>
            <el-table-column prop="pull_count" label="下载次数" width="200"></el-table-column>
            <el-table-column prop="creation_time" label="创建时间" width="200">
                <template v-slot:default="{ row }">
                    <span>{{ timeTranslate(row.creation_time) }}</span>
                </template>
            </el-table-column>
            <el-table-column fixed="right" label="操作">
                <template v-slot:default="{ row }">
                    <el-button @click.prevent="handleDelete(row)" type="danger" size="small">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>

        <!-- 表单 -->
        <el-dialog :title="title" width="780px" append-to-body destroy-on-close :model-value="open" @close="cancel()">
            <el-form :model="form" ref="formRef" :rules="rules" label-width="100px" :inline="false">
                <el-form-item label="镜像名称:" prop="imageName">
                    <el-input v-model="form.imageName" placeholder="例如：testnginx.tar" clearable></el-input>
                </el-form-item>
                <el-form-item label="项目名称:" prop="projectName">
                    <el-input v-model="form.projectName" placeholder="例如：cloud" clearable></el-input>
                </el-form-item>
                <el-form-item label="标签:" prop="tag">
                    <el-input v-model="form.tag" placeholder="例如：v1.0.0" clearable></el-input>
                </el-form-item>
                <el-form-item label="镜像路径:" prop="deployPath">
                    <el-upload ref="upefloadRef" class="upload-demo" accept=".tar" :headers="upload.headers"
                        :action="upload.url + '?imageName=' + form.imageName + '&projectName=' + form.projectName + '&tag=' + form.tag"
                        :disabled="upload.isUploading" :file-list="upload.fileList" :limit="1"
                        :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
                        <el-icon class="el-icon--upload">
                            <upload-filled />
                        </el-icon>
                        <div class="el-upload__text">
                            将文件拖到此处，或
                            <em>点击上传</em>
                        </div>
                    </el-upload>
                </el-form-item>
            </el-form>
            <template v-slot:footer>
                <span>
                    <el-button @click="cancel()">取消</el-button>
                    <el-button type="primary" @click="submitFileForm()">确定</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
</template>
<script>
export default {
    data: () => ({
        description: "harbor仓库镜像信息查询与设置",
    }),
};
</script>

<script setup>
import axiosUtil from '@/utils/axiosUtil'
import base from '@/utils/base'
import utc from 'dayjs/plugin/utc'
//请求路径
const baseUrl = ref("api/v1/harbor")
//导入基础
const {
    proxy,
    ids,
    total,
    tableData,
    queryList,
    queryForm,
    multiple,
    open,
    tablePage,
    title,
    baseGetList,
    baseGet,
    baseUpdate,
    baseAdd,
    baseDelete
} = base()
//查询参数
const queryParams = reactive({
    //创建时间
    dateRange: []
});
//引用表单参数
const formRef = ref(null);
// 表单参数
const form = ref({
    /** */
    deployId: null,
    /** 镜像名称*/
    imageName: "",
    tag: "",
    projectName: "cloud",
    /** 容器状态*/
    deployStatus: "",
    /** 镜像时间*/
    createTime: "",
});
//表单校验
const rules = {
    imageName: { required: true, trigger: "blur", message: "镜像名称不能为空" },
    projectName: { required: true, trigger: "blur", message: "镜像名称不能为空" },
    tag: { required: true, trigger: "blur", message: "镜像标签不能为空" }
};

//上传组件
const upefloadRef = ref(null);
// 导入参数
const upload = reactive({
    fileList: [],
    // 是否显示弹出层
    open: false,
    // 弹出层标题
    title: "导入列表",
    // 是否禁用上传
    isUploading: false,
    // 设置上传的请求头部
    headers: { Authorization: "Bearer " + sessionStorage.token },
    // 上传的地址
    url: "/space/api/v1/image/uploadImageTar"
})


function timeTranslate(val) {
    proxy.$dayjs.extend(utc)
    return proxy.$dayjs(val).utc().format('YYYY-MM-DD HH:mm:ss')
}

// 文件上传中处理
const handleFileUploadProgress = (event, file, fileList) => {
    upload.isUploading = true;
}
/** 上传文件成功操作 */
const handleFileSuccess = (response) => {
    upefloadRef.value.clearFiles();
    upload.isUploading = false;
    open.value=false
    getDataList()
}
/** 按钮 */
const submitFileForm = () => {
    upefloadRef.value.submit();
}
/** 提交按钮 */
function submitForm() {
    formRef.value.validate(valid => {
        if (valid) {
            if (form.value.deployId !== null) {
                baseUpdate(baseUrl.value, form.value)
            } else {
                baseAdd(baseUrl.value, form.value)
            }
        }
    });
}

// 多选框选中数据
function handleSelectionChange(selection) {
    ids.value = selection.map(item => item.id);
    multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
    open.value = true;
    reset();
    title.value = "添加";
}

// 表单重置
function reset() {
    form.value = {
        /** */
        deployId: null,
        /** 镜像名称*/
        imageName: "",
        tag: "",
        projectName: "cloud",
        /** 容器状态*/
        deployStatus: "",
        /** 镜像时间*/
        createTime: "",
    };
    nextTick(() => {
        formRef.value.resetFields();
    });
}

// 取消按钮
function cancel() {
    open.value = false;
    reset();
}

//修改按钮
function handleEdit(row) {
    const id = row.deployId || ids;
    baseGet(baseUrl.value, form, id, '修改')
};

/** 重置按钮操作 */
function resetQuery() {
    proxy.resetForm(queryForm.value);
    proxy.handleQuery(queryParams, getDataList);
}

/**删除行数据
 */
function handleDelete(row) {
    const array = row.deployId || ids.value;
    baseDelete(baseUrl.value, array)
};

/**
 * 初始化查询参数
 */
function getDataList() {
    axiosUtil.axiosGet("/api/v1/harbor/projects/repositories?projectName=cloud&page=" + tablePage.pageNum + "&pageSize=" + tablePage.pageSize).then(res => {
        const resData = res.data.data
        console.log(resData)
        tableData.value = resData.list;
        total.value = resData.total
    })
}
getDataList()
</script>
<style lang="scss" scoped></style>
