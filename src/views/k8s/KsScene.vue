<template>
    <div class="ve_container">
        <!-- 搜索 -->
        <el-form ref="queryForm" :inline="true" :model="queryParams">
            <el-form-item label="名称" prop="name">
                <el-input clearable v-model="queryParams.name" placeholder="请输入名称"></el-input>
            </el-form-item>
            <el-form-item label="创建时间" prop="dateRange">
                <el-date-picker v-model="queryParams.dateRange" style="width: 240px" value-format="YYYYMMDD"
                                type="daterange" range-separator="-" start-placeholder="开始时间"
                                end-placeholder="结束时间">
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
                    <el-col :span="24">
                        <h3>常用操作</h3>
                    </el-col>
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
                    <el-col :span="1.5">
                        <el-button type="warning" plain>
                            <el-icon>
                                <Download />
                            </el-icon>
                            导出
                        </el-button>
                    </el-col>
                    <el-col :span="24">
                        <el-row :gutter="20" class="mb8">
                            <el-col :span="24">
                                <h3>常用场景</h3>
                            </el-col>
                            <el-col :span="4">
                                <el-button type="primary" size="large" plain>
                                    小批量个性化场景
                                </el-button>
                            </el-col>
                            <el-col :span="4">
                                <el-button type="primary" size="large" plain>
                                    大规模协同制造场景
                                </el-button>
                            </el-col>
                            <el-col :span="4">
                                <el-button type="primary" size="large" plain>
                                    产品质量检测场景
                                </el-button>
                            </el-col>
                            <el-col :span="4">
                                <el-button type="primary" size="large" plain>
                                    生产状态监控场景
                                </el-button>
                            </el-col>
                            <el-col :span="24" style="margin-top: 10px;margin-bottom: -20px">
                                <h3>场景列表</h3>
                            </el-col>
                        </el-row>
                    </el-col>
                </el-row>

            </template>
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column prop="name" label="场景名称"></el-table-column>
            <el-table-column prop="isCommon" label="是否常用">
                <template v-slot="{ row }">
                    <el-tag :type="
                        row.isCommon == '1'
                            ? 'success'
                            : 'info'
                    ">
                        {{
                            getStatusMsg(row.isCommon)
                        }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="isRelease" label="是否发布">
                <template v-slot="{ row }">
                    <el-tag :type="
                        row.isRelease == '1'
                            ? 'success'
                            : 'info'
                    ">
                        {{
                            getStatusMsg(row.isRelease)
                        }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间"></el-table-column>
            <el-table-column prop="remark" label="备注"></el-table-column>
            <el-table-column fixed="right" label="操作">
                <template v-slot:default="{ row }">
                    <el-button @click.prevent="handleEdit(row)" type="primary">
                        进入场景
                    </el-button>
                    <el-button @click.prevent="handleDelete(row)" type="danger">
                        删除场景
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>

        <!-- 表单 -->
        <el-dialog :title="title" width="580px" append-to-body destroy-on-close :model-value="open" @close="cancel()">
            <el-form :model="form" ref="formRef" :rules="rules" label-width="100px" :inline="false">
                <el-form-item label="场景名称:" prop="name">
                    <el-input v-model="form.name" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="是否常用:" prop="isCommon">
                    <el-radio-group v-model="form.isCommon" class="ml-4">
                        <el-radio :label="item.dictValue" size="large" v-for="item in statusOptions" :key="item.dictValue">{{item.dictLabel}}</el-radio>
                    </el-radio-group>
<!--                    <el-input v-model="form.isCommon" placeholder="请输入" clearable></el-input>-->
                </el-form-item>
                <el-form-item label="是否发布:" prop="isRelease">
                    <el-radio-group v-model="form.isRelease" class="ml-4">
                        <el-radio :label="item.dictValue" size="large" v-for="item in statusOptions" :key="item.dictValue">{{item.dictLabel}}</el-radio>
                    </el-radio-group>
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
        description: "应用场景信息查询与设置"
    })
};
</script>

<script setup>
import {
    reactive,
    ref,
    onMounted,
    getCurrentInstance,
    nextTick
} from "vue";
import { listScene, getScene, addScene, updateScene, delScene } from "@/api/k8s/scene";
import router from '@/router/index'
const { proxy } = getCurrentInstance();

// 选中数组
const ids = ref([]);
// 非多个禁用
const multiple = ref(true);
//弹出层标题
const title = ref("");
// 是否显示弹出层
const open = ref(false);
//查询条件集合
const queryList = ref([]);
//列表数据
const tableData = ref([]);
//查询参数
const queryParams = reactive({
    //创建时间
    dateRange: []
});
//分页参数
const tablePage = reactive({
    pageNum: 1,
    pageSize: 10
});
//总条目
const total = ref(0);
//引用表单参数
const formRef = ref(null);
//查询表单参数
const queryForm = ref(null);
// 表单参数
const form = reactive({
    /** */
    id: "",
    /** 场景名称*/
    name: "",
    /** 是否常用*/
    isCommon: "0",
    /** 是否发布*/
    isRelease: "0",
    /** 创建时间*/
    createTime: "",
    /** 备注*/
    remark: ""
});
//表单校验
const rules = {
    name: { required: true, trigger: "blur", message: "场景名称不能为空" },
};

const statusOptions=ref([])
proxy.getDicts("common_is").then(response => {
    statusOptions.value = response.data.data;
});

function getStatusMsg(status) {
    return proxy.selectDictLabel(statusOptions.value, status);
}
/** 提交按钮 */
const submitForm = () => {
    formRef.value.validate(valid => {
        if (valid) {
            if (form.id !== null) {
                updateScene(form).then(response => {
                    proxy.globalMessage(response.status, response.message);
                    open.value = false;
                    getDataList();
                });
            } else {
                addScene(form).then(response => {
                    proxy.globalMessage(response.status, response.message);
                    open.value = false;
                    getDataList();
                });
            }
        }
    });
};
// 多选框选中数据
const handleSelectionChange = (selection) => {
    ids.value = selection.map(item => item.id);
    multiple.value = !selection.length;
};

/** 新增按钮操作 */
const handleAdd = () => {
    open.value = true;
    reset();
    title.value = "添加";
};

// 表单重置
const reset = () => {
    form.id = null;
    form.name = "";
    form.isCommon = "0";
    form.isRelease = "0";
    form.createTime = "";
    form.remark = "";
    nextTick(() => {
        formRef.value.resetFields();
    });
};
// 取消按钮
const cancel = () => {
    open.value = false;
    reset();
};
//修改按钮
const handleEdit = (row) => {
    const sceneId = row.id || ids;
    router.push('/scene/data/'+sceneId)
    // getScene(sceneId).then(res => {
    //     open.value = true;
    //     const data = res.data.data;
    //     form.id = data.id;
    //     form.name = data.name;
    //     form.isCommon = data.isCommon;
    //     form.isRelease = data.isRelease;
    //     form.createTime = data.createTime;
    //     form.remark = data.remark;
    //     title.value = "修改";
    // });
};

/** 重置按钮操作 */
const resetQuery = () => {
    proxy.resetForm(queryForm.value);
    proxy.handleQuery(queryParams, getDataList);
};

/**删除行数据
 */
const handleDelete = (row) => {
    const sceneIds = row.id || ids.value;
    proxy
        .$confirm("是否确认删除编号为\"" + sceneIds + "\"的数据项?", "警告", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
        })
        .then(() => {
            return delScene(sceneIds);
        }).then((response) => {
        proxy.globalMessage(response.status, response.message);
        getDataList();
    });
};
/**
 * 初始化查询参数
 */
const initData = () => {
    proxy.setQueryParams("name", "like", queryParams.name, queryList.value);
    if (queryParams.dateRange.length > 0) {
        proxy.setQueryParams("create_time", "date(>=)", queryParams.dateRange[0], queryList.value);
        proxy.setQueryParams("create_time", "date(<=)", queryParams.dateRange[1], queryList.value);
    }
};
/**
 * 获取列表数据
 */
const getDataList = async () => {
    queryList.value = [];
    initData();
    const data = {
        queryList: queryList.value
    };
    listScene(tablePage, data).then(res => {
        total.value = res.data.total;
        tableData.value = res.data.tableList;
    });
};


onMounted(async () => {
    await getDataList();
});
</script>

<style lang="scss" scoped>
</style>
