<template>
  <div class="song-lyric">
    <h1 class="lyric-title">歌词</h1>
    <transition-group name="lyric-fade">
      <!--有歌词-->
      <ul :style="{ top: lrcTop }" class="has-lyric" v-if="lyr.length" key="has-lyric">
        <!-- <li v-for="(item, index) in lyr" v-bind:key="index">
          {{ item[1] }}
        </li> -->
        <li v-for="(item, index) in lyr" :key="index" :class="{ active: index === currentLyricIndex }">
          {{ item[1] }}
        </li>

      </ul>
      <!--没歌词-->
      <div v-else class="no-lyric" key="no-lyric">
        <span>暂无歌词</span>
      </div>
    </transition-group>
    <div class="album-score">
      <!--      <div>-->
      <!--        <h3>歌单评分：</h3>-->
      <!--        <div>-->
      <!--          <el-rate v-model="value5" disabled></el-rate>-->
      <!--        </div>-->
      <!--      </div>-->
      <!--      <span></span>-->
      <div>
        <!--        歌曲评分-->
        <h3>评价：</h3>
        <div @click="pushValue()">
          <el-rate v-model="value3" show-text allow-half></el-rate>
        </div>
      </div>
    </div>
    <!--    <comment :playId="id" :type="0"></comment>-->
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import mixin from '../mixins'
import Comment from '../components/Comment'
import { getSongScore, setSongScore } from '../api/index'

export default {
  name: 'lyric',
  mixins: [mixin],
  components: {
    Comment
  },
  data() {
    return {
      lrcTop: '200px', // 歌词滑动
      showLrc: false, // 切换唱片和歌词
      lyr: [], // 当前歌曲的歌词
      value3: 0,
      value5: 0,
      currentLyricIndex: 0  // 当前歌词索引
    }
  },
  computed: {
    ...mapGetters([
      'curTime',
      'id', // 歌曲ID
      'lyric', // 歌词
      'listOfSongs', // 存放的音乐
      'listIndex', // 当前歌曲在歌曲列表的位置
      'userId' // 用户ID
    ])
  },
  watch: {
    id: function () {
      this.lyr = this.parseLyric(this.listOfSongs[this.listIndex].lyric)
    },
    // 播放时间的开始和结束
    // curTime: function () {
    //   // 处理歌词位置及颜色
    //   if (this.lyr.length !== 0) {
    //     for (let i = 0; i < this.lyr.length; i++) {
    //       // 先把所有歌词恢复默认样式
    //       if (this.curTime >= this.lyr[i][0]) {
    //         for (let j = 0; j < this.lyr.length; j++) {
    //           document.querySelectorAll('.has-lyric li')[j].style.color = '#000'
    //           document.querySelectorAll('.has-lyric li')[j].style.fontSize = '15px'
    //         }
    //         // 高亮当前行歌词
    //         if (i >= 0) {
    //           document.querySelectorAll('.has-lyric li')[i].style.color = '#95d2f6'
    //           document.querySelectorAll('.has-lyric li')[i].style.fontSize = '25px'
    //         }
    //       }
    //     }
    //   }
    // }
    curTime(newTime) {
      if (!this.lyr || !this.lyr.length) return

      // 防止数组越界
      if (
        this.currentLyricIndex < this.lyr.length - 1 &&
        newTime >= this.lyr[this.currentLyricIndex + 1][0]
      ) {
        this.currentLyricIndex++
      }
    }
  },
  created() {
    this.lyr = this.lyric ? this.lyric : []
    console.log(this.lyr)
    this.getRank(this.id, this.userId) // 获取评分
  },
  methods: {
    // 获取评分
    getRank(id, userId) {
      getSongScore(id, userId)
        .then(res => {
          this.value5 = res / 2
        })
        .catch(err => {
          console.log(err)
        })
    },
    // 提交评分
    pushValue() {
      if (this.loginIn) {
        let params = new URLSearchParams()
        params.append('songId', this.id)
        params.append('consumerId', this.userId)
        params.append('score', this.value3 * 2)
        setSongScore(params)
          .then(res => {
            if (res.code === 1) {
              this.getRank(this.id, this.userId)
              this.notify(res.msg, 'success')
            } else {
              this.notify(res.msg, 'error')
            }
          })
          .catch(err => {
            console.log(err)
          })
      } else {
        this.value3 = null
        this.notify('请先登录', 'warning')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../assets/css/lyric.scss';
</style>
