<template>
    <div class="ve_container">
        <!-- 搜索 -->
        <el-form ref="queryForm" :inline="true" :model="queryParams">
            <el-form-item label="名称" prop="mirrorName">
                <el-input clearable v-model="queryParams.mirrorName" placeholder="请输入名称"></el-input>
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
                            新增
                        </el-button>
                    </el-col>
                    <el-col :span="1.5">
                        <el-button type="primary" plain @click="handleAdd">
                            <el-icon>
                                <Plus />
                            </el-icon>
                            新建命名空间
                        </el-button>
                    </el-col>
                </el-row>
            </template>
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column prop="mirrorName" label="名称" width="200"></el-table-column>
            <el-table-column prop="mirrorName" label="镜像" width="200"></el-table-column>
            <el-table-column prop="mirrorName" label="启动时间" width="200"></el-table-column>
            <el-table-column prop="mirrorName" label="重启次数" width="200"></el-table-column>
            <el-table-column prop="mirrorPath" label="状态" width="200"></el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="200"></el-table-column>
            <el-table-column prop="remark" label="备注" show-overflow-tooltip></el-table-column>
            <el-table-column fixed="right" label="操作">
                <template v-slot:default="{ row }">
                    <!-- <el-button @click.prevent="handleEdit(row)" type="primary" size="small">
                        修改
                    </el-button> -->
                    <el-button @click.prevent="handleDelete(row)" type="danger" size="small">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>

        <!-- 表单 -->
        <el-dialog :title="title" width="580px" append-to-body destroy-on-close :model-value="open" @close="cancel()">
            <el-form :model="form" ref="formRef" :rules="rules" label-width="80px" :inline="false">
                <el-form-item label="镜像名称:" prop="mirrorName">
                    <el-input v-model="form.mirrorName" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="镜像地址:" prop="mirrorPath">
                    <el-input v-model="form.mirrorPath" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="创建时间:" prop="createTime">
                    <el-input v-model="form.createTime" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="备注:" prop="remark">
                    <el-input v-model="form.remark" placeholder="请输入" clearable></el-input>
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
        description: "pod管理",
    }),
};
</script>

<script setup>
import axiosUtil from '@/utils/axiosUtil'
import base from '@/utils/base'
//请求路径
const baseUrl = ref("api/v1/ks_mirror")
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
    mirrorId: "",
    /** 镜像名称*/
    mirrorName: "",
    /** 镜像地址*/
    mirrorPath: "",
    /** 创建时间*/
    createTime: "",
    /** 备注*/
    remark: "",
});
//表单校验
const rules = {
    mirrorId: { required: true, trigger: "blur", message: "不能为空" },
    mirrorName: { required: true, trigger: "blur", message: "镜像名称不能为空" },
    mirrorPath: { required: true, trigger: "blur", message: "镜像地址不能为空" },
    createTime: { required: true, trigger: "blur", message: "创建时间不能为空" },
    remark: { required: true, trigger: "blur", message: "备注不能为空" },
};

/** 提交按钮 */
function submitForm() {
    formRef.value.validate(valid => {
        if (valid) {
            if (form.value.mirrorId !== null) {
                baseUpdate(baseUrl.value, form.value)
            } else {
                baseAdd(baseUrl.value, form.value)
            }
        }
    });
}

// 多选框选中数据
function handleSelectionChange(selection) {
    ids.value = selection.map(item => item.mirrorId);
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
        mirrorId: "",
        mirrorName: "",
        mirrorPath: "",
        createTime: "",
        remark: "",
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
    const id = row.mirrorId || ids;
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
    const array = row.mirrorId || ids.value;
    baseDelete(baseUrl.value, array)
};

/**
 * 初始化查询参数
 */
function getDataList() {
    queryList.value = []
    proxy.setQueryParams("name", "like", queryParams.mirrorName, queryList.value)
    if (queryParams.dateRange.length > 0) {
        proxy.setQueryParams("create_time", "date(>=)", queryParams.dateRange[0], queryList.value)
        proxy.setQueryParams("create_time", "date(<=)", queryParams.dateRange[1], queryList.value)
    }
    baseGetList(baseUrl.value, tablePage)
}

getDataList()
</script>
<style lang="scss" scoped></style>
