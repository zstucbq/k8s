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
                            </el-icon>新增
                        </el-button>
                    </el-col>
                    <el-col :span="1.5">
                        <el-button type="danger" plain :disabled="multiple" @click="handleDelete">
                            <el-icon>
                                <Delete />
                            </el-icon>删除
                        </el-button>
                    </el-col>
                    <el-col :span="1.5">
                        <el-button type="warning" plain>
                            <el-icon>
                                <Download />
                            </el-icon>导出
                        </el-button>
                    </el-col>
                </el-row>
            </template>
            <el-table-column type="selection" width="55" align="center" />
                <el-table-column prop="ksName" label="服务名称"></el-table-column>
                <el-table-column prop="ksApi" label="API地址"></el-table-column>
                <el-table-column  label="测试账户">
                    <template v-slot:default="{ row }">
                        <el-tag type="info">
                           账号：{{row.ksUsername}}
                        </el-tag><br/>
                        <el-tag type="info">
                           密码：{{row.ksPassword}}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="ksType" label="服务类型"></el-table-column>
                <el-table-column prop="ksDocPath" label="文档地址"></el-table-column>
                <el-table-column prop="userName" label="发布者"></el-table-column>
                <el-table-column prop="createTime" label="发布时间"></el-table-column>
                <el-table-column prop="remark" label="备注"></el-table-column>
            <el-table-column fixed="right" label="操作">
                <template v-slot:default="{ row }">
                    <el-button @click.prevent="handleEdit(row)" type="primary">
                        修改
                    </el-button>
                    <el-button @click.prevent="handleDelete(row)" type="danger">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>

        <!-- 表单 -->
        <el-dialog :title="title" width="580px" append-to-body destroy-on-close :model-value="open" @close="cancel()">
            <el-form :model="form" ref="formRef" :rules="rules" label-width="80px" :inline="false">
                    <el-form-item label="服务名称:" prop="ksName">
                        <el-input v-model="form.ksName" placeholder="请输入" clearable></el-input>
                    </el-form-item>
                    <el-form-item label="API地址:" prop="ksApi">
                        <el-input v-model="form.ksApi" placeholder="请输入" clearable></el-input>
                    </el-form-item>
                    <el-form-item label="API账户:" prop="ksUsername">
                        <el-input v-model="form.ksUsername" placeholder="请输入" clearable></el-input>
                    </el-form-item>
                    <el-form-item label="API密码:" prop="ksPassword">
                        <el-input v-model="form.ksPassword" placeholder="请输入" clearable></el-input>
                    </el-form-item>
                    <el-form-item label="服务价格:" prop="ksMoney">
                        <el-input v-model="form.ksMoney" placeholder="请输入" clearable></el-input>
                    </el-form-item>
<!--                    <el-form-item label="服务类型:" prop="ksType">-->
<!--                        <el-input v-model="form.ksType" placeholder="请输入" clearable></el-input>-->
<!--                    </el-form-item>-->
                    <el-form-item label="文档地址:" prop="ksDocPath">
                        <el-input v-model="form.ksDocPath" placeholder="请输入" clearable></el-input>
                    </el-form-item>
                    <el-form-item label="备注:" prop="remark">
                        <el-input type="textarea" v-model="form.remark" placeholder="请输入" clearable></el-input>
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
            description: "信息查询与设置",
        }),
    };
</script>

<script setup>
    import {
        reactive,
        ref,
        onMounted,
        getCurrentInstance,
        nextTick,
    } from "vue";
    import { listRelease, getRelease, addRelease, updateRelease, delRelease } from '@/api/k8s/release'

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
    })
    //总条目
    const total = ref(0);
    //引用表单参数
    const formRef = ref(null);
    //查询表单参数
    const queryForm = ref(null);
    // 表单参数
    const form = reactive({
        /** */
            ksId:"",
        /** 服务名称*/
            ksName:"",
        /** API地址*/
            ksApi:"",
        /** API账户*/
            ksUsername:"",
        /** API密码*/
            ksPassword:"",
        /** 服务价格*/
            ksMoney:"",
        /** 服务类型*/
            ksType:"",
        /** 镜像地址*/
            ksPath:"",
        /** 文档地址*/
            ksDocPath:"",
        /** 发布者id*/
            userId:"",
        /** 发布者*/
            userName:"",
        /** 发布时间*/
            createTime:"",
        /** 备注*/
            remark:"",
    });
    //表单校验
    const rules = {
        ksId: { required: true, trigger: "blur", message: "不能为空" },
        ksName: { required: true, trigger: "blur", message: "服务名称不能为空" },
        ksApi: { required: true, trigger: "blur", message: "API地址不能为空" },
        ksUsername: { required: true, trigger: "blur", message: "API账户不能为空" },
        ksPassword: { required: true, trigger: "blur", message: "API密码不能为空" },
        ksMoney: { required: true, trigger: "blur", message: "服务价格不能为空" },
        ksType: { required: true, trigger: "blur", message: "服务类型不能为空" },
        ksPath: { required: true, trigger: "blur", message: "镜像地址不能为空" },
        ksDocPath: { required: true, trigger: "blur", message: "文档地址不能为空" },
        userId: { required: true, trigger: "blur", message: "发布者id不能为空" },
        userName: { required: true, trigger: "blur", message: "发布者不能为空" },
        createTime: { required: true, trigger: "blur", message: "发布时间不能为空" },
        remark: { required: true, trigger: "blur", message: "备注不能为空" },
    };
    /** 提交按钮 */
    const submitForm = () => {
        formRef.value.validate(valid => {
            if (valid) {
                if (form.ksId !== null) {
                    updateRelease(form).then(response => {
                        proxy.globalMessage(response.status, response.message);
                        open.value = false;
                        getDataList();
                    });
                } else {
                    addRelease(form).then(response => {
                        proxy.globalMessage(response.status, response.message);
                        open.value = false;
                        getDataList();
                    });
                }
            }
        });
    }
    // 多选框选中数据
    const handleSelectionChange = (selection) => {
        ids.value = selection.map(item => item.ksId);
        multiple.value = !selection.length;
    }

    /** 新增按钮操作 */
    const handleAdd = () => {
        open.value = true;
        reset();
        title.value = "添加";
    }

    // 表单重置
    const reset = () => {
        form.ksId = "";
        form.ksName = "";
        form.ksApi = "";
        form.ksUsername = "";
        form.ksPassword = "";
        form.ksMoney = "";
        form.ksType = "";
        form.ksPath = "";
        form.ksDocPath = "";
        form.userId = "";
        form.userName = "";
        form.createTime = "";
        form.remark = "";
        nextTick(() => {
            formRef.value.resetFields();
        });
    }
    // 取消按钮
    const cancel = () => {
        open.value = false;
        reset();
    }
    //修改按钮
    const handleEdit = (row) => {
        const releaseId = row.ksId || ids;
        getRelease(releaseId).then(res => {
            open.value = true;
            const data = res.data.data;
            form.ksId =  data.ksId;
            form.ksName =  data.ksName;
            form.ksApi =  data.ksApi;
            form.ksUsername =  data.ksUsername;
            form.ksPassword =  data.ksPassword;
            form.ksMoney =  data.ksMoney;
            form.ksType =  data.ksType;
            form.ksPath =  data.ksPath;
            form.ksDocPath =  data.ksDocPath;
            form.userId =  data.userId;
            form.userName =  data.userName;
            form.createTime =  data.createTime;
            form.remark =  data.remark;
            title.value = '修改';
        })
    };

    /** 重置按钮操作 */
    const resetQuery = () => {
        proxy.resetForm(queryForm.value);
        proxy.handleQuery(queryParams, getDataList);
    }

    /**删除行数据
     */
    const handleDelete = (row) => {
        const releaseIds = row.ksId || ids.value;
        proxy
            .$confirm('是否确认删除编号为"' + releaseIds + '"的数据项?', "警告", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
            })
            .then(() => {
                return delRelease(releaseIds)
            }).then((response) => {
            proxy.globalMessage(response.status, response.message);
            getDataList();
        });
    };
    /**
     * 初始化查询参数
     */
    const initData = () => {
        proxy.setQueryParams("ks_name", "like", queryParams.name, queryList.value)
        if (queryParams.dateRange.length > 0) {
            proxy.setQueryParams("create_time", "date(>=)", queryParams.dateRange[0], queryList.value)
            proxy.setQueryParams("create_time", "date(<=)", queryParams.dateRange[1], queryList.value)
        }
    }
    /**
     * 获取列表数据
     */
    const getDataList = async () => {
        queryList.value = []
        initData();
        const data = {
            queryList: queryList.value
        }
        listRelease(tablePage, data).then(res => {
            total.value = res.data.total
            tableData.value = res.data.tableList;
        })
    };


    onMounted(async () => {
        await getDataList();
    });
</script>

<style lang="scss" scoped>
</style>
