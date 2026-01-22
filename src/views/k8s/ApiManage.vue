<template>
    <div class="ve_container">
        <!-- 搜索 -->
        <!-- <el-form ref="queryForm" :inline="true" :model="queryParams">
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
        </el-form> -->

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
                            新增路由
                        </el-button>
                    </el-col>
                </el-row>
            </template>
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column prop="route_id" label="名称" width="200"></el-table-column>
            <el-table-column label="匹配规则" width="300">
                <template v-slot:default="{ row }">
                    <el-tag class="ml-2" v-for="item in row.route_definition.predicates">
                        {{ item.name }} : {{ item.args.pattern }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="uri" label="路由地址" width="400">
                <template v-slot:default="{ row }">
                    {{ row.route_definition.uri }}
                </template>
            </el-table-column>
            <el-table-column label="访问示例" width="400">
                <template v-slot:default="{ row }">
                    <el-tag class="ml-2" v-for="item in row.route_definition.predicates">
                        {{ apiurl }}{{ item.args.pattern }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column fixed="right" label="操作" width="200">
                <template v-slot:default="{ row }">
                    <el-button @click.prevent="handleEdit(row)" type="primary" size="small">
                        修改
                    </el-button>
                    <el-button @click.prevent="handleDelete(row)" type="danger" size="small">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>

        <!-- 表单 -->
        <el-dialog :title="title" width="580px" append-to-body destroy-on-close :model-value="open" @close="cancel()">
            <el-form :model="form" ref="formRef" :rules="rules" label-width="100px" :inline="false">
                <el-form-item label="名称:" prop="id">
                    <el-input v-model="form.id" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="路由地址:" prop="uri">
                    <el-input v-model="form.uri" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="匹配类型:" prop="predicatesName">
                    <el-select v-model="form.predicatesName" placeholder="请选择" style="width: 500px;">
                        <el-option v-for="item in options" :key="item.value" :label="item.label"
                                   :value="item.value" />
                    </el-select>
                </el-form-item>
                <el-form-item label="匹配规则:" prop="pattern">
                    <el-input v-model="form.pattern" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="执行顺序:" prop="order">
                    <el-input v-model="form.order" type="number" placeholder="请输入" clearable></el-input>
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
        description: "网关管理"
    })
};
</script>

<script setup>
import axiosUtil from "@/utils/axiosUtil";
import base from "@/utils/base";
//请求路径
const baseUrl = ref("/gateway/routes");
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
} = base();
//查询参数
const queryParams = reactive({
    //创建时间
    dateRange: []
});

const options = [
    {
        value: "Path",
        label: "Path"
    },
    {
        value: "Host",
        label: "Host"
    },
    {
        value: "Method",
        label: "Method"
    },
    {
        value: "RemoteAddr",
        label: "RemoteAddr"
    }
];
const apiurl = ref("");
//引用表单参数
const formRef = ref(null);
// 表单参数
const form = ref({
    /** */
    uri: "",
    /** 镜像名称*/
    id: "",
    /** 镜像地址*/
    order: "",
    /** 创建时间*/
    predicatesName: "",
    pattern: ""
});
//表单校验
const rules = {
    uri: { required: true, trigger: "blur", message: "路由地址不能为空" },
    id: { required: true, trigger: "blur", message: "路由名称不能为空" },
    mirrorPath: { required: true, trigger: "blur", message: "镜像地址不能为空" },
    predicatesName: { required: true, trigger: "change", message: "匹配类型不能为空" },
    pattern: { required: true, trigger: "blur", message: "匹配规则不能为空" }
};

/** 提交按钮 */
function submitForm() {
    formRef.value.validate(valid => {
        if (valid) {
            if (form.value.filters) {
                const data = {
                    uri: form.value.uri,
                    id: form.value.id,
                    order: form.value.order,
                    filters: [{
                        name: "StripPrefix",
                        args: {
                            "_genkey_0": "1"
                        }
                    }],
                    predicates: [{
                        name: form.value.predicatesName,
                        args: {
                            pattern: form.value.pattern
                        }
                    }]
                };
                axiosUtil.axiosPut(baseUrl.value + `/${form.value.id}`, data).then(res => {
                    proxy.globalMessage(res.status, res.message);
                    open.value = false;
                    getDataList();
                });
            } else {
                const data = {
                    uri: form.value.uri,
                    id: form.value.id,
                    order: form.value.order,
                    filters: [{
                        name: "StripPrefix",
                        args: {
                            "_genkey_0": "1"
                        }
                    }],
                    predicates: [{
                        name: form.value.predicatesName,
                        args: {
                            pattern: form.value.pattern
                        }
                    }]
                };
                axiosUtil.axiosPost(baseUrl.value, data).then(res => {
                    proxy.globalMessage(res.status, res.message);
                    open.value = false;
                    getDataList();
                });
            }

        }
    });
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
        uri: "",
        /** 镜像名称*/
        id: "",
        /** 镜像地址*/
        order: "",
        /** 创建时间*/
        predicatesName: "",
        pattern: ""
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
    axiosUtil.axiosGet(baseUrl.value + "/" + row.route_id, null).then(res => {
        const data = res.data.data;
        form.value = data;
        form.value.predicatesName = data.predicates[0].name;
        form.value.pattern = data.predicates[0].args.pattern;
        open.value = true;
        title.value = "修改路由";
    });
};

/** 重置按钮操作 */
function resetQuery() {
    proxy.resetForm(queryForm.value);
    proxy.handleQuery(queryParams, getDataList);
}

/**删除行数据
 */
function handleDelete(row) {
    proxy
        .$confirm("是否确认名称为\"" + row.route_id + "\"的数据项?", "警告", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
        })
        .then(() => {
            return axiosUtil.axiosDelete(baseUrl.value + "/" + row.route_id);
        }).then((response) => {
        proxy.globalMessage(response.status, response.message);
        getDataList();
    });
};

/**
 * 初始化查询参数
 */
function getDataList() {
    queryList.value = [];
    axiosUtil.axiosGet(baseUrl.value).then(res => {
        apiurl.value = res.data.url;
        total.value = res.data.tableList.size;
        tableData.value = res.data.tableList;
    });

}

getDataList();
</script>
<style lang="scss" scoped></style>
