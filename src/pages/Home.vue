<template>
  <div class="home">
    <!--轮播图-->
    <swiper :swiperList="swiperList"/>
    <!--热门歌单-->
    <div class="section">
      <div class="section-title">歌单补给站</div>
      <content-list :contentList="songList" path="song-list-album"></content-list>
    </div>
    <!--热门歌手-->
<!--    <div class="section">-->
<!--      <div class="section-title">歌曲推荐</div>-->
<!--      <content-list :contentList="singerList" path="singer-album"></content-list>-->
<!--    </div>-->
    <!--推荐歌曲-->
    <div class="section">
      <div class="section-title">大家都在听</div>
<!--      <content-list :contentList="recommendList" path="singer-album"></content-list>-->
      <div class="songs-body">
        <album-content :songList="recommendList">
        </album-content>
      </div>
    </div>
  </div>
</template>

<script>
import { swiperList } from '../assets/data/swiper'
import Swiper from '../components/Swiper'
import ContentList from '../components/ContentList'
import {getSongList, getAllSinger, getRecommendSong} from '../api/index'
import {mapGetters} from 'vuex'
import AlbumContent from '../components/AlbumContent.vue'

export default {
  name: 'home',
  components: {
    AlbumContent,
    Swiper,
    ContentList
  },
  data () {
    return {
      swiperList: [], // 轮播图列表
      songList: [], // 歌单列表
      singerList: [], // 歌手列表
      recommendList: [] // 歌曲列表
    }
  },
  computed: {
    ...mapGetters([
      'userId'
    ])
  },
  created () {
    this.swiperList = swiperList
    // 获取歌单列表
    // eslint-disable-next-line no-undef
    this.getSongList(this.userId)
    // 获取歌手列表
    // this.getSingerList()
    // 获取歌曲列表
    this.getRecommendList(this.userId)
    // 删除localstorage中的userId
    // window.localStorage.setItem('userId', null)
  },
  methods: {
    getSongList (userId) {
      getSongList(userId)
        .then(res => {
          this.songList = res.sort().slice(0, 10)
        })
        .catch(err => {
          console.log(err)
        })
    },
    getSingerList () {
      getAllSinger()
        .then(res => {
          this.singerList = res.sort().slice(0, 10)
        })
        .catch(err => {
          console.log(err)
        })
    },
    getRecommendList (userId) {
      getRecommendSong(userId)
        .then(res => {
          this.recommendList = res.sort().slice(0, 10)
          // this.recommendList.push(res[0])
          console.log(this.recommendList)
        })
        .catch(err => {
          console.log(err)
        })
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../assets/css/home.scss';
</style>
