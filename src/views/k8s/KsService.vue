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
                        <el-button type="danger" plain :disabled="multiple" @click="handleDelete">
                            <el-icon>
                                <Delete />
                            </el-icon>
                            删除
                        </el-button>
                    </el-col>
                </el-row>
            </template>
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column prop="uid" label="编号" width="200"></el-table-column>
            <el-table-column prop="ksId" label="名称" width="200"></el-table-column>
            <el-table-column prop="userId" label="命名空间" width="200"></el-table-column>
            <el-table-column prop="userName" label="资源版本号"></el-table-column>
            <el-table-column fixed="right" label="操作">
                <template v-slot:default="{ row }">
                    <el-button @click.prevent="handleEdit(row)" type="primary" size="small">
                        修改/查看
                    </el-button>
                    <el-button @click.prevent="handleDelete(row)" type="danger" size="small">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>
    </div>
</template>
<script>
export default {
    data: () => ({
        description: "service管理",
    }),
};
</script>

<script setup>
import axiosUtil from '@/utils/axiosUtil'
import base from '@/utils/base'
//请求路径
const baseUrl = ref("api/v1/ks_order")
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
    orderId: "",
    /** 服务id*/
    ksId: "",
    /** 购买者id*/
    userId: "",
    /** 购买者*/
    userName: "",
    /** 购买时间*/
    createTime: "",
    /** 购买备注*/
    remark: "",
});
//表单校验
const rules = {
    orderId: { required: true, trigger: "blur", message: "不能为空" },
    ksId: { required: true, trigger: "blur", message: "服务id不能为空" },
    userId: { required: true, trigger: "blur", message: "购买者id不能为空" },
    userName: { required: true, trigger: "blur", message: "购买者不能为空" },
    createTime: { required: true, trigger: "blur", message: "购买时间不能为空" },
    remark: { required: true, trigger: "blur", message: "购买备注不能为空" },
};

/** 提交按钮 */
function submitForm() {
    formRef.value.validate(valid => {
        if (valid) {
            if (form.value.id !== null) {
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
        orderId: "",
        ksId: "",
        userId: "",
        userName: "",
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
    const id = row.id || ids;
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
    const array = row.id || ids.value;
    baseDelete(baseUrl.value, array)
};

/**
 * 初始化查询参数
 */
function getDataList() {
    queryList.value = []
    proxy.setQueryParams("name", "like", queryParams.name, queryList.value)
    if (queryParams.dateRange.length > 0) {
        proxy.setQueryParams("create_time", "date(>=)", queryParams.dateRange[0], queryList.value)
        proxy.setQueryParams("create_time", "date(<=)", queryParams.dateRange[1], queryList.value)
    }
    baseGetList(baseUrl.value, tablePage)
}

getDataList()
</script>
<style lang="scss" scoped></style>
