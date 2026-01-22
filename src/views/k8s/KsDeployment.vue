<template>
    <div class="ve_container">
        <!-- 搜索 -->
        <el-form ref="queryForm" :inline="true" :model="queryParams">
            <el-form-item label="名称" prop="name">
                <el-input clearable v-model="queryParams.name" placeholder="请输入名称"></el-input>
            </el-form-item>
            <el-form-item label="创建时间" prop="dateRange">
                <el-date-picker v-model="queryParams.dateRange" style="width: 240px" value-format="YYYYMMDD"
                    type="daterange" range-separator="-" start-placeholder="开始时间" end-placeholder="结束时间">
                </el-date-picker>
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
        }">
            <template #tool_bar>
                <el-row :gutter="10" class="mb8">
                    <el-col :span="1.5">
                        <el-button type="primary" plain @click="handleAdd">
                            <el-icon>
                                <Plus />
                            </el-icon>
                            启动应用
                        </el-button>
                    </el-col>
                    <el-col :span="1.5">
                        <el-button type="primary" plain @click="handleAdd">
                            <el-icon>
                                <Plus />
                            </el-icon>
                            命名空间
                        </el-button>
                    </el-col>
                </el-row>
            </template>
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column label="应用名称" width="200">
                <template v-slot:default="{ row }">
                    {{row.spec.selector?row.spec.selector.name:"" }}
                </template>
            </el-table-column>
            <el-table-column label="service名称" width="200">
                <template v-slot:default="{ row }">
                    {{ row.metadata.name }}
                </template>
            </el-table-column>
            <el-table-column label="命名空间" width="200">
                <template v-slot:default="{ row }">
                    {{ row.metadata.namespace }}
                </template>
            </el-table-column>
            <el-table-column label="端口映射" width="400">
                <template v-slot:default="{ row }">
                    <el-tag class="ml-2" v-for="item in row.spec.ports">
                        {{ item.port }}:{{ item.nodePort }}/{{ item.protocol }}
                    </el-tag>

                </template>
            </el-table-column>
            <el-table-column prop="apiVersion" label="api版本" width="100"></el-table-column>
            <el-table-column prop="" label="服务类型">
                <template v-slot:default="{ row }">
                    {{ row.spec.type }}
                </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="200">
                <template v-slot:default="{ row }">
                    {{ timeTranslate(row.metadata.creationTimestamp) }}
                </template>
            </el-table-column>
            <el-table-column fixed="right" label="操作">
                <template v-slot:default="{ row }">
                    <el-button @click.prevent="handleDelete(row.spec.selector.name)" type="danger" size="small">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>

        <!-- 表单 -->
        <el-dialog :title="title" width="780px" append-to-body destroy-on-close :model-value="open" @close="cancel()">
            <el-form :model="form" ref="formRef" :rules="rules" label-width="120px" :inline="false">
                <el-form-item label="应用名称:" prop="deploymentName">
                    <el-input v-model="form.deploymentName" placeholder="请输入应用名称" clearable></el-input>
                </el-form-item>
                <el-form-item label="选择镜像仓库" prop="image">
                    <el-select style="width: 100%" v-model="form.image" placeholder="">
                        <el-option v-for="item in imageList" :key="item.id" :label="item.name + ':' + item.tagname"
                            :value="item.name + ':' + item.tagname">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="命名空间:" prop="nameSpace">
                    <el-input v-model="form.nameSpace" placeholder="请输入命名空间" clearable></el-input>
                </el-form-item>
                <el-form-item label="service名称:" prop="serviceName">
                    <el-input v-model="form.serviceName" placeholder="请输入service名称" clearable></el-input>
                </el-form-item>
                <el-form-item label="service类型:" prop="serviceType">
                    <el-input v-model="form.serviceType" placeholder="请输入NodePort" disabled clearable></el-input>
                </el-form-item>
                <el-form-item label="容器端口:" prop="portList">
                    <el-input v-model="form.portList" placeholder="请输入容器端口，多个请用逗号(,)隔开" clearable></el-input>
                </el-form-item>
            </el-form>
            <template v-slot:footer>
                <span>
                    <el-button @click="cancel()">取消</el-button>
                    <el-button type="primary" @click="submitForm()">确定</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
</template>
<script>
export default {
    data: () => ({
        description: "部署应用信息",
    }),
};
</script>

<script setup>
import axiosUtil from '@/utils/axiosUtil'
import base from '@/utils/base'
import { useStore } from "vuex";
import utc from 'dayjs/plugin/utc'
//请求路径
const baseUrl = ref("api/v1/deployment")
const store = useStore();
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
    /** 服务名称*/
    deploymentName: "",
    nameSpace: "",
    portList: "",
    /** 镜像地址*/
    image: "",
    /** 文档地址*/
    serviceName: "",
    serviceType: "NodePort",
});
//表单校验
const rules = {
    deploymentName: { required: true, trigger: "blur", message: "应用名称不能为空" },
    serviceName: { required: true, trigger: "blur", message: "service名称不能为空" },
    portList: { required: true, trigger: "blur", message: "容器端口不能为空" },
    nameSpace: { required: true, trigger: "blur", message: "命名空间不能为空" },
};

const imageList = ref([])

function getImageList() {
    axiosUtil.axiosGet("/api/v1/harbor/projects/repositories?projectName=cloud").then(res => {
        const resData = res.data.data
        imageList.value = resData.list;
    })
}

function timeTranslate(val) {
    proxy.$dayjs.extend(utc)
    return proxy.$dayjs(val).utc().format('YYYY-MM-DD HH:mm:ss')
}


/** 提交按钮 */
function submitForm() {
    formRef.value.validate(valid => {
        if (valid) {
            axiosUtil.axiosPost(`/api/v1/deployment/app`, form.value).then(res => {
                proxy.globalMessage(res.status, res.message);
                open.value = false;
                baseGetList(url, tablePage)
            })
        }
    });
}

// 多选框选中数据
function handleSelectionChange(selection) {
    ids.value = selection.map(item => item.ksId);
    multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
    open.value = true;
    reset();
    title.value = "启动信息";
}

// 表单重置
function reset() {
    form.value = {
        /** 服务名称*/
        deploymentName: "",
        nameSpace: "",
        portList: "",
        /** 镜像地址*/
        image: "",
        /** 文档地址*/
        serviceName: "",
        serviceType: "NodePort",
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
    const id = row.ksId || ids;
    baseGet(baseUrl.value, form, id, '修改')
};

/** 重置按钮操作 */
function resetQuery() {
    proxy.resetForm(queryForm.value);
    proxy.handleQuery(queryParams, getDataList);
}

/**删除行数据
 */
function handleDelete(name) {
    proxy
        .$confirm('是否确认删除名称为"' + name + '"的应用?', "警告", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
        })
        .then(() => {
            return axiosUtil.axiosDelete(`api/v1/deployment/app/`+name)
        }).then((response) => {
            proxy.globalMessage(response.status, response.message);
            baseGetList(url, tablePage);
        });
};

/**
 * 初始化查询参数
 */
function getDataList() {
    axiosUtil.axiosGet("/api/v1/deployment/list?namespace=default").then(res => {
        const resData = res.data.tableList
        tableData.value = resData.items;
        console.log(tableData.value)
        total.value = resData.total
    })
}
getDataList()
getImageList()
</script>
<style lang="scss" scoped></style>
