<template>
    <div class="ve_container">
        <el-page-header @back="goBack" />
        <h3>场景简介</h3>
        <el-card>
            <el-form :model="form" ref="formRef" :rules="rules" label-width="100px" :inline="false">
                <el-form-item label="场景名称:" prop="name">
                    <el-input v-model="form.name" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="场景简介:" prop="intro">
                    <el-input v-model="form.intro" type="textarea" :rows="8" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="备注:" prop="remark">
                    <el-input v-model="form.remark" placeholder="请输入" clearable></el-input>
                </el-form-item>
                <el-form-item label="创建时间:" prop="isRelease">
                  {{form.createTime}}
                </el-form-item>
            </el-form>
        </el-card>
        <h3>操作内容</h3>
        <el-card>
            <el-row :gutter="20">
                <el-col :span="6">
                    <el-button size="large" class="action_btn" type="primary">低代码开发</el-button>
                </el-col>
                <el-col :span="6">
                    <el-button size="large" type="primary" class="action_btn">孪生编排</el-button>
                </el-col>   <el-col :span="6">
                    <el-button size="large" type="primary" class="action_btn">孪生发布及监控</el-button>
                </el-col>   <el-col :span="6">
                    <el-button size="large" type="primary" class="action_btn">低代码发布及监控</el-button>
                </el-col>
            </el-row>
            <el-row :gutter="20" style="margin-top: 20px">
                <el-col :span="6">
                    <el-button size="large" type="primary" class="action_btn">算法模型</el-button>
                </el-col>   <el-col :span="6">
                <el-button size="large" type="primary" class="action_btn">数据存储管理</el-button>
            </el-col>   <el-col :span="6">
                <el-button size="large" type="primary" class="action_btn">数据接入管理</el-button>
            </el-col>
            </el-row>
        </el-card>
    </div>
</template>
<script>
export default {
    data: () => ({
        description: "应用场景详细信息查询与设置"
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
import { useRoute, useRouter } from 'vue-router';
let router = useRouter();
let route = useRoute();
const { proxy } = getCurrentInstance();

const form=ref({
    name:'测试场景',
    intro:'这是一套测试应用场景',
    remark:'请仔细阅读简介',
    createTime:'2024-01-29 12:42'
})
const goBack = () => {
    router.back()
}
</script>

<style lang="scss" scoped>
.action_btn{
    width: 250px;
    height: 100px;
    font-size: 28px;
}
</style>
