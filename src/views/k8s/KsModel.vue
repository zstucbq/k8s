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
                </el-row>
            </template>
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column prop="name" label="名称"></el-table-column>
            <el-table-column prop="content" label="描述"></el-table-column>
            <el-table-column prop="imgPath" label="示例图片">
                <template #default="scope">
                    <img src="@/assets/img.png">
                </template>
            </el-table-column>
            <el-table-column prop="modelPath" label="模型路径"></el-table-column>
            <el-table-column prop="createTime" label="创建时间"></el-table-column>
            <el-table-column prop="remark" label="备注"></el-table-column>
            <el-table-column fixed="right" label="操作" width="350">
                <template v-slot:default="{ row }">
                    <el-button @click.prevent="()=>{modelOpen=true,modelPath=row.modelPath}" type="primary" size="small">
                        查看模型
                    </el-button>
                    <el-button @click.prevent="handleEdit(row)" type="primary" size="small">
                        虚实映射
                    </el-button>
                    <el-button @click.prevent="handleEdit(row)" type="primary" size="small">
                        修改
                    </el-button>
                    <el-button @click.prevent="handleDelete(row)" type="danger" size="small">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>

        <el-dialog title="模型展示" width="1280px" append-to-body destroy-on-close :model-value="modelOpen"
                   @close="()=>{modelOpen=false}">
            <iframe :src="modelPath" width="1100px" height="800px"></iframe>
        </el-dialog>

        <!-- 表单 -->
        <el-dialog :title="title" width="580px" append-to-body destroy-on-close :model-value="open" @close="cancel()">
            <el-form :model="form" ref="formRef" :rules="rules" label-width="80px" :inline="false">
                <el-form-item label="名称:" prop="name">
                    <el-input v-model="form.name" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="描述:" prop="content">
                    <el-input type="textarea" autosize v-model="form.content" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="示例图片:" prop="imgPath">
                    <el-input v-model="form.imgPath" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="模型路径:" prop="modelPath">
                    <el-input v-model="form.modelPath" placeholder="请输入" clearable></el-input>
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
        description: "信息查询与设置"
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
import { listModel, getModel, addModel, updateModel, delModel } from "@/api/k8s/model";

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
    /** 编号*/
    id: "",
    /** 名称*/
    name: "",
    /** 描述*/
    content: "",
    /** 示例图片*/
    imgPath: "",
    /** 模型路径*/
    modelPath: "",
    /** 创建时间*/
    createTime: "",
    /** 备注*/
    remark: ""
});
//表单校验
const rules = {
    name: { required: true, trigger: "blur", message: "名称不能为空" },
    content: { required: true, trigger: "blur", message: "描述不能为空" },
    modelPath: { required: true, trigger: "blur", message: "模型路径能为空" }
};
const modelOpen = ref(false);
const modelPath=ref("www.baidu.com")
/** 提交按钮 */
const submitForm = () => {
    formRef.value.validate(valid => {
        if (valid) {
            if (form.id !== null) {
                updateModel(form).then(response => {
                    proxy.globalMessage(response.status, response.message);
                    open.value = false;
                    getDataList();
                });
            } else {
                addModel(form).then(response => {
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
    form.content = "";
    form.imgPath = "";
    form.modelPath = "";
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
    const modelId = row.id || ids;
    getModel(modelId).then(res => {
        open.value = true;
        const data = res.data.data;
        form.id = data.id;
        form.name = data.name;
        form.content = data.content;
        form.imgPath = data.imgPath;
        form.modelPath = data.modelPath;
        form.createTime = data.createTime;
        form.remark = data.remark;
        title.value = "修改";
    });
};

/** 重置按钮操作 */
const resetQuery = () => {
    proxy.resetForm(queryForm.value);
    proxy.handleQuery(queryParams, getDataList);
};

/**删除行数据
 */
const handleDelete = (row) => {
    const modelIds = row.id || ids.value;
    proxy
        .$confirm("是否确认删除编号为\"" + modelIds + "\"的数据项?", "警告", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
        })
        .then(() => {
            return delModel(modelIds);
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
    listModel(tablePage, data).then(res => {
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
