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
            onSelectionChange: (val) => handleSelectionChange(val),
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
                            创建应用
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
                    <!--                    <el-col :span="1.5">-->
                    <!--                        <el-button type="warning" plain>-->
                    <!--                            <el-icon>-->
                    <!--                                <Download />-->
                    <!--                            </el-icon>导出-->
                    <!--                        </el-button>-->
                    <!--                    </el-col>-->
                </el-row>
            </template>
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column prop="deployName" label="应用名称">
                <template v-slot="{ row }">
                    <el-button type="primary" link @click="hadnleRowDbclick(row)">{{ row.deployName }}</el-button>
                </template>
            </el-table-column>
            <el-table-column prop="depContent" label="应用描述"></el-table-column>
            <el-table-column prop="serviceName" label="service名称"></el-table-column>
            <el-table-column prop="imagePath" label="镜像路径" width="350"></el-table-column>
            <el-table-column label="发布状态">
                <template v-slot="{ row }">
                    <el-tag :type="
                        row.status == 1
                            ? 'success'
                            : 'info'
                    ">
                        {{
                            getStatusMsg(row.status)
                        }}
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间"></el-table-column>
            <el-table-column fixed="right" label="操作" width="420">
                <template v-slot:default="{ row }">
                    <el-button @click.prevent="handleRestartDep(row)" type="primary">
                        重启
                    </el-button>
                    <el-button @click.prevent="handleEdit(row)" type="primary">
                        修改
                    </el-button>
                    <el-button @click.prevent="handleEditYaml('deploy',row)" type="primary">
                        修改源文件
                    </el-button>
                    <el-button @click.prevent="releaseDeploy(row)" :type="row.status == 1? 'danger': 'primary'">
                        {{ row.status == 1 ? "撤销发布" : "发布" }}
                    </el-button>
                    <el-button @click.prevent="handleDelete(row)" type="danger">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </ve-table>

        <!-- 发布应用表单 -->
        <el-dialog title="发布应用" width="580px" append-to-body destroy-on-close :model-value="releaseOpen"
                   @close="releaseCancel()">
            <el-form :model="releaseForm" ref="releaseFormRef" :rules="releaseRules" label-width="100px"
                     :inline="false">
                <el-form-item label="服务名称:" prop="ksName">
                    <el-input v-model="releaseForm.ksName" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="服务地址:" prop="ksApi">
                    <el-input v-model="releaseForm.ksApi" placeholder="(ip:port)多个请用,隔开" clearable></el-input>
                </el-form-item>
                <el-form-item label="测试账户:" prop="ksUsername">
                    <el-input v-model="releaseForm.ksUsername" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="测试密码:" prop="ksPassword">
                    <el-input v-model="releaseForm.ksPassword" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="文档地址:" prop="ksDocPath">
                    <el-upload ref="upefloadRef" class="upload-demo" accept=".json" :headers="upload.headers"
                               :action="upload.url" :disabled="upload.isUploading" :file-list="upload.fileList"
                               :limit="1"
                               :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess"
                               :auto-upload="false" drag
                               :on-exceed="handleExceed">
                        <el-icon class="el-icon--upload">
                            <upload-filled />
                        </el-icon>
                        <div class="el-upload__text">
                            将文件拖到此处，或
                            <em>点击上传</em>
                        </div>
                        <div class="el-upload__tip" style="color:red" slot="tip">
                            提示：仅允许导入.json格式文件！
                        </div>
                    </el-upload>
                </el-form-item>
                <el-form-item label="备注:" prop="remark">
                    <el-input type="textarea" :row="4" v-model="releaseForm.remark" placeholder="请输入"
                              clearable></el-input>
                </el-form-item>
            </el-form>
            <template v-slot:footer>
                <span>
                    <el-button @click="releaseCancel()">取消</el-button>
                    <el-button type="primary" @click="sumbitReleaseForm()">确定</el-button>
                </span>
            </template>
        </el-dialog>

        <el-dialog title="应用详情" width="880px" append-to-body destroy-on-close :model-value="serviceOpen"
                   @close="()=>{serviceOpen=false}">
            <el-descriptions
                class="margin-top"
                title="service信息"
                :column="3"
                border
            >
                <template #extra>
                    <el-button type="primary" icon="Edit" @click="handleEditYaml('service')">修改源文件</el-button>
                </template>
                <el-descriptions-item>
                    <template #label>
                        <div class="cell-item">
                            <el-icon :style="iconStyle">
                                <user />
                            </el-icon>
                            名称：
                        </div>
                    </template>
                    {{ deployService.metadata.name }}
                </el-descriptions-item>
                <el-descriptions-item>
                    <template #label>
                        <div class="cell-item">
                            <el-icon :style="iconStyle">
                                <iphone />
                            </el-icon>
                            clusterIP：
                        </div>
                    </template>
                    {{ deployService.spec.clusterIP }}
                </el-descriptions-item>
                <el-descriptions-item>
                    <template #label>
                        <div class="cell-item">
                            <el-icon :style="iconStyle">
                                <location />
                            </el-icon>
                            端口映射：
                        </div>
                    </template>
                    <el-tag class="ml-2" v-for="item in deployService.spec.ports">
                        协议：{{ item.protocol }}/{{ item.targetPort }}>{{ item.nodePort }}
                    </el-tag>
                </el-descriptions-item>
                <el-descriptions-item>
                    <template #label>
                        <div class="cell-item">
                            <el-icon :style="iconStyle">
                                <office-building />
                            </el-icon>
                            创建时间：
                        </div>
                    </template>
                    {{ timeTranslate(deployService.metadata.creationTimestamp) }}
                </el-descriptions-item>
            </el-descriptions>
            <el-divider />
            <el-descriptions
                class="margin-top"
                title="pod信息"
                :column="3"
                border
                v-for="item in deployPod.items">
                <template #extra>
                    <el-button type="primary" icon="Edit" @click="handleEditYaml('pod')">修改</el-button>
                </template>
                <el-descriptions-item>
                    <template #label>
                        <div class="cell-item">
                            <el-icon :style="iconStyle">
                                <user />
                            </el-icon>
                            名称：
                        </div>
                    </template>
                    {{ item.metadata.name }}
                </el-descriptions-item>
                <!--                <el-descriptions-item>-->
                <!--                    <template #label>-->
                <!--                        <div class="cell-item">-->
                <!--                            <el-icon :style="iconStyle">-->
                <!--                                <iphone />-->
                <!--                            </el-icon>-->
                <!--                            容器ID：-->
                <!--                        </div>-->
                <!--                    </template>-->
                <!--                    {{ item.status.containerStatuses[0].containerID}}-->
                <!--                </el-descriptions-item>-->
                <el-descriptions-item>
                    <template #label>
                        <div class="cell-item">
                            <el-icon :style="iconStyle">
                                <location />
                            </el-icon>
                            hostIP：
                        </div>
                    </template>
                    {{ item.status.hostIP }}
                </el-descriptions-item>
                <el-descriptions-item>
                    <template #label>
                        <div class="cell-item">
                            <el-icon :style="iconStyle">
                                <tickets />
                            </el-icon>
                            状态：
                        </div>
                    </template>
                    <el-tag>{{ item.status.phase }}</el-tag>
                </el-descriptions-item>
                <el-descriptions-item>
                    <template #label>
                        <div class="cell-item">
                            <el-icon :style="iconStyle">
                                <office-building />
                            </el-icon>
                            最近启动时间：
                        </div>
                    </template>
                    {{ timeTranslate(item.status.startTime) }}
                </el-descriptions-item>
            </el-descriptions>
        </el-dialog>

        <!-- 修改yaml文件 -->
        <el-dialog title="yaml文件修改" width="880px" append-to-body destroy-on-close :model-value="yamlOpen"
                   @close="()=>{yamlOpen=false}">
            <Codemirror
                v-model:value="deployYaml"
                :options="cmOptions"
                border
                ref="yamlTextRef"
            >
            </Codemirror>
            <template v-slot:footer>
                <span>
                    <el-button @click="()=>{yamlOpen=false}">取消</el-button>
                    <el-button type="primary" @click="submitYamlForm()">确定</el-button>
                </span>
            </template>
        </el-dialog>
        <!-- 修改应用信息表单 -->
        <el-dialog title="修改应用" width="580px" append-to-body destroy-on-close :model-value="deployOpen"
                   @close="()=>{deployOpen=false}">
            <el-form :model="deployForm" label-width="80px" :inline="false">
                <el-form-item label="应用描述:" prop="depContent">
                    <el-input type="textarea" :rows="4" v-model="deployForm.depContent" placeholder="请输入应用描述"
                              clearable></el-input>
                </el-form-item>
            </el-form>
            <template v-slot:footer>
                <span>
                    <el-button type="primary" @click="submitDeployForm()">修改源文件</el-button>
                </span>
            </template>
        </el-dialog>

        <!-- 创建应用表单 -->
        <el-dialog :title="title" width="580px" append-to-body destroy-on-close :model-value="open" @close="cancel()">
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
                <!--                <el-form-item label="命名空间:" prop="nameSpace">-->
                <!--                    <el-input v-model="form.nameSpace" placeholder="请输入命名空间" clearable></el-input>-->
                <!--                </el-form-item>-->
                <el-form-item label="service名称:" prop="serviceName">
                    <el-input v-model="form.serviceName" placeholder="请输入service名称" clearable></el-input>
                </el-form-item>
                <!--                <el-form-item label="service类型:" prop="serviceType">-->
                <!--                    <el-input v-model="form.serviceType" placeholder="请输入NodePort" disabled clearable></el-input>-->
                <!--                </el-form-item>-->
                <el-form-item label="容器端口:" prop="portList">
                    <el-input v-model="form.portList" placeholder="请输入容器端口，多个请用逗号(,)隔开"
                              clearable></el-input>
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
import { listBase, getBase, addBase, updateBase, delBase } from "@/api/k8s/ks_deploy";
import { addRelease, delRelease } from "@/api/k8s/release";
import { ElLoading, genFileId } from "element-plus";
import axiosUtil from "@/utils/axiosUtil";
import utc from "dayjs/plugin/utc";
import Codemirror from "codemirror-editor-vue3";
import "codemirror/addon/lint/lint.css";
import "codemirror/lib/codemirror.css";
import "codemirror/theme/monokai.css";
import "codemirror/theme/ayu-mirage.css";
import "codemirror/theme/neo.css";
import "codemirror/mode/yaml/yaml";
import "codemirror/addon/lint/lint";
import "codemirror/addon/lint/yaml-lint";
import { nextTick } from "vue";

window.jsyaml = import.meta.globEager("js-yaml");

const { proxy } = getCurrentInstance();

const statusOptions = ref([]);
// 选中数组
const ids = ref([]);
// 非多个禁用
const multiple = ref(true);
//弹出层标题
const title = ref("");
// 是否显示弹出层
const open = ref(false);
const deployOpen = ref(false);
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

const serviceOpen = ref(false);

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
    url: "/space/api/v1/role/import"
});

// 表单参数
const deployForm = reactive({
    /** */
    deployId: "",
    /** 部署名称*/
    deployName: "",
    /** 部署路径*/
    imagePath: "",
    /** */
    userId: "",
    /** 发布状态*/
    status: "",
    /** */
    depContent: "",
    /** 部署时间*/
    createTime: ""
});
// 表单参数
const form = reactive({
    /** 服务名称*/
    deploymentName: "",
    nameSpace: "default",
    portList: "",
    /** 镜像地址*/
    image: "",
    /** 服务名称*/
    serviceName: "",
    serviceType: "NodePort"
});
//表单校验
const rules = {
    deploymentName: { required: true, trigger: "blur", message: "应用名称不能为空" },
    serviceName: { required: true, trigger: "blur", message: "service名称不能为空" },
    portList: { required: true, trigger: "blur", message: "容器端口不能为空" },
    nameSpace: { required: true, trigger: "blur", message: "命名空间不能为空" }
};
const releaseRules = ref({
    ksName: { required: true, trigger: "blur", message: "服务名称不能为空" },
    ksApi: { required: true, trigger: "blur", message: "API地址不能为空" },
    ksUsername: { required: true, trigger: "blur", message: "测试账户不能为空" },
    ksPassword: { required: true, trigger: "blur", message: "测试密码不能为空" }
});
const releaseFormRef = ref(null);

const imageList = ref([]);
const deployService = ref({});
const deployPod = ref({});

proxy.getDicts("release_status").then(response => {
    statusOptions.value = response.data.data;
});

function getStatusMsg(status) {
    return proxy.selectDictLabel(statusOptions.value, status);
}

const releaseOpen = ref(false);
const releaseForm = ref({});

const yamlType = ref("");
const yamlOpen = ref(false);
const yamlTextRef = ref(null);
const deployYaml = ref("");
const cmOptions = reactive({
    mode: "text/x-yaml",// 模式
    theme: "ayu-mirage", // 主题
    gutters: ["CodeMirror-lint-markers"],
    lineNumbers: true,// 显示左边行号（默认false,即不显示）
    foldGutter: true,
    matchBrackets: true,
    autoCloseBrackets: true,
    smartIndent: true,
    styleActiveLine: true,
    lint: true
});

const testFrom = ref({});

function releaseDeploy(row) {
    releaseOpen.value = true;
    testFrom.value = row;
    releaseReset();
}

function releaseCancel() {
    releaseOpen.value = false;
    releaseReset();
}

function releaseReset() {
    releaseForm.value.ksId = "";
    releaseForm.value.ksName = testFrom.value.deployName;
    releaseForm.value.ksApi = "";
    releaseForm.value.ksUsername = "";
    releaseForm.value.ksPassword = "";
    releaseForm.value.ksMoney = "";
    releaseForm.value.ksType = "";
    releaseForm.value.ksPath = "";
    releaseForm.value.ksDocPath = "";
    releaseForm.value.userId = "";
    releaseForm.value.userName = "";
    releaseForm.value.createTime = "";
    releaseForm.value.remark = "";
    nextTick(() => {
        releaseFormRef.value.resetFields();
    });
}

function sumbitReleaseForm() {
    releaseForm.value.depId = testFrom.value.deployId;
    addRelease(releaseForm.value).then(response => {
        proxy.globalMessage(response.status, response.message);
        releaseOpen.value = false;
        updateBase(testFrom.value).then(response => {
            getDataList();
        });
    });
}

function handleEditYaml(type, row) {
    yamlType.value = type;
    yamlOpen.value = true;
    if (type == "service") {
        axiosUtil.axiosGet(`/api/v1/service/${deployService.value.metadata.namespace}/${deployService.value.metadata.name}/yaml`).then(res => {
            const resData = res.data.data;
            deployYaml.value = resData;
        });
    }
    if (type == "deploy") {
        axiosUtil.axiosGet(`/api/v1/deployment/${row.namespace}/${row.deployName}/yaml`).then(res => {
            const resData = res.data.data;
            deployYaml.value = resData;
        });
    }
}

function submitYamlForm() {
    console.log(yamlType.value);
    const data = {
        yaml: deployYaml.value
    };
    if (yamlType.value == "service") {
        axiosUtil.axiosPut("/api/v1/service/yaml", data).then(res => {
            proxy.globalMessage(200, "修改成功");
            yamlOpen.value = false;
        });
    }
    if (yamlType.value == "deploy") {
        axiosUtil.axiosPut("/api/v1/deployment/yaml", data).then(res => {
            proxy.globalMessage(200, "修改成功");
            yamlOpen.value = false;
        });
    }
}

function getImageList() {
    axiosUtil.axiosGet("/api/v1/harbor/projects/repositories?projectName=cloud").then(res => {
        const resData = res.data.data;
        imageList.value = resData.list;
    });
}

function timeTranslate(val) {
    proxy.$dayjs.extend(utc);
    return proxy.$dayjs(val).utc().format("YYYY-MM-DD HH:mm:ss");
}

function handleRestartDep(row) {
    console.log(row);
    let loading = ElLoading.service({
        lock: true,
        text: "Loading",
        background: "rgba(0, 0, 0, 0.7)"
    });
    axiosUtil.axiosGet(`/api/v1/deployment/status/${row.namespace}/${row.deployName}?`).then(res => {
        proxy.globalMessage(200, "重启成功");
    }).finally(r => {
        setTimeout(() => {
            loading.close();
        }, 1000);
    });
}

function hadnleRowDbclick(row) {
    axiosUtil.axiosGet(`/api/v1/service/${row.namespace}/${row.serviceName}`).then(res => {
        deployService.value = res.data.data;
        console.log(deployService.value);
    });
    axiosUtil.axiosGet(`/api/v1/pod/getPodByDeploymentName/${row.namespace}/${row.deployName}`).then(res => {
        deployPod.value = res.data.data;
    });
    setTimeout(() => {
        serviceOpen.value = true;
    }, 1000);
}

const handleExceed = (fileList) => {
    const file = fileList[0];
    console.log(file);
    file.uid = genFileId();
    upefloadRef.value.clearFiles();
    upefloadRef.value.handleStart(file);
};
// 文件上传中处理
const handleFileUploadProgress = (event, file, fileList) => {
    upload.isUploading = true;
};
/** 上传文件成功操作 */
const handleFileSuccess = (response) => {
    upload.fileList = [];
    upefloadRef.value.clearFiles();
    upload.isUploading = false;
    upload.open = false;
    proxy.$alert(response.message, "导入结果", { dangerouslyUseHTMLString: true });
    getDataList();
};
/** 导入信息按钮 */
const submitFileForm = () => {
    if (upload.fileList.length > 0) {
        upefloadRef.value.submit();

    } else {
        proxy.globalMessage(500, "请先选择要上传的文件");

    }
};

/** 提交按钮 */
const submitForm = () => {
    formRef.value.validate(valid => {
        if (valid) {
            axiosUtil.axiosPost(`/api/v1/deployment/app`, form).then(res => {
                proxy.globalMessage(res.status, res.message);
                open.value = false;
                getDataList();
            });
        }
    });
};
// 多选框选中数据
const handleSelectionChange = (selection) => {
    ids.value = selection.map(item => item.deployId);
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
    form.deploymentName = "";
    form.nameSpace = "default";
    form.portList = "";
    form.image = "";
    form.serviceName = "";
    form.serviceType = "NodePort";
    nextTick(() => {
        formRef.value.resetFields();
    });
};
// 取消按钮
const cancel = () => {
    open.value = false;
    reset();
};

function submitDeployForm() {
    updateBase(deployForm).then(response => {
        proxy.globalMessage(response.status, response.message);
        deployOpen.value = false;
        getDataList();
    });
}

//修改按钮
const handleEdit = (row) => {
    const baseId = row.deployId || ids;
    getBase(baseId).then(res => {
        deployOpen.value = true;
        const data = res.data.data;
        deployForm.deployId = data.deployId;
        deployForm.deployName = data.deployName;
        deployForm.imagePath = data.imagePath;
        deployForm.userId = data.userId;
        deployForm.status = data.status;
        deployForm.depContent = data.depContent;
        deployForm.createTime = data.createTime;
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
    const baseIds = row.deployId || ids.value;
    proxy
        .$confirm("是否确认删除编号为\"" + baseIds + "\"的数据项?", "警告", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
        })
        .then(() => {
            return delBase(baseIds);
        }).then((response) => {
        proxy.globalMessage(response.status, response.message);
        getDataList();
    });
};
/**
 * 初始化查询参数
 */
const initData = () => {
    proxy.setQueryParams("deploy_name", "like", queryParams.name, queryList.value);
    proxy.setQueryParams("user_id", "=", sessionStorage.uid, queryList.value);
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
    listBase(tablePage, data).then(res => {
        total.value = res.data.total;
        tableData.value = res.data.tableList;
    });
};


onMounted(async () => {
    await getDataList();
    getImageList();
});
</script>

<style lang="scss" scoped>
</style>
