import {getSongOfSingerName, getCollectionOfUser} from '../api/index'
import {mapGetters} from 'vuex'

const mixin = {
  computed: {
    ...mapGetters([
      'userId',
      'loginIn'
    ])
  },
  methods: {
    // 提示信息
    notify(title, type) {
      this.$notify({
        title: title,
        type: type
      })
    },
    // 获取图片信息
    attachImageUrl(srcUrl) {
      return srcUrl ? this.$store.state.configure.HOST + srcUrl || '../assets/img/user.jpg' : ''
    },
    attachBirth(val) {
      let birth = String(val).match(/[0-9-]+(?=\s)/)
      return Array.isArray(birth) ? birth[0] : birth
    },
    // 得到名字后部分
    replaceFName(str) {
      let arr = str.split('-')
      return arr[1]
    },
    // 得到名字前部分
    replaceLName(str) {
      let arr = str.split('-')
      return arr[0]
    },
    // 播放
    toplay: function (id, url, pic, index, name, lyric) {
      this.$store.commit('setId', id)
      this.$store.commit('setListIndex', index)
      this.$store.commit('setUrl', this.$store.state.configure.HOST + url)
      this.$store.commit('setpicUrl', this.$store.state.configure.HOST + pic)
      this.$store.commit('setTitle', this.replaceFName(name))
      this.$store.commit('setArtist', this.replaceLName(name))
      this.$store.commit('setLyric', this.parseLyric(lyric))
      if (this.loginIn) {
        this.$store.commit('setIsActive', false)
        getCollectionOfUser(this.userId)
          .then(res => {
            for (let item of res) {
              if (item.songId === id) {
                this.$store.commit('setIsActive', true)
                break
              }
            }
          })
          .catch(err => {
            console.log(err)
          })
      }
    },
    // 解析歌词
    // parseLyric(text) {
    //   let lines = text.split('\n')
    //   let pattern = /\[\d{2}:\d{2}.(\d{3}|\d{2})\]/g
    //   let result = []
    //
    //   // 对于歌词格式不对的特殊处理
    //   if (!(/\[.+\]/.test(text))) {
    //     return [[0, text]]
    //   }
    //
    //   while (!pattern.test(lines[0])) {
    //     lines = lines.slice(1)
    //   }
    //
    //   lines[lines.length - 1].length === 0 && lines.pop()
    //   for (let item of lines) {
    //     let time = item.match(pattern) // 存前面的时间段
    //     let value = item.replace(pattern, '') // 存歌词
    //     for (let item1 of time) {
    //       let t = item1.slice(1, -1).split(':')
    //       if (value !== '') {
    //         result.push([parseInt(t[0], 10) * 60 + parseFloat(t[1]), value])
    //       }
    //     }
    //   }
    //   result.sort(function (a, b) {
    //     return a[0] - b[0]
    //   })
    //   return result
    // },
    parseLyric(text) {

      if (!text) return [];
      const lines = text.split('\n');
      // 修改后的正则：匹配 [mm:ss.xx] 或 [mm:ss.xxx]
      const pattern = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))\]/;
      const result = [];

      // 遍历每一行
      lines.forEach(line => {
        const matches = line.match(pattern);
        if (matches) {
          const minutes = parseInt(matches[1], 10);
          const seconds = parseInt(matches[2], 10);
          // 判断毫秒部分位数（2位表示百分之一秒，3位表示毫秒）
          const ms = matches[3] ? parseInt(matches[3], 10) : 0;
          const time = minutes * 60 + seconds + (matches[3] ? (matches[3].length === 2 ? ms / 100 : ms / 1000) : 0);
          // 去掉时间标签后获取歌词内容
          const content = line.replace(pattern, '').trim();
          // 只有内容不为空时才加入解析结果
          if (content) {
            result.push([time, content]);
          }
        }
      });

      // 如果没有解析出任何时间标签，就按原始文本返回
      if (!result.length) {
        return [[0, text]];
      }

      // 按时间排序
      result.sort((a, b) => a[0] - b[0]);
      return result;
    },
    // 搜索音乐
    getSong() {
      if (!this.$route.query.keywords) {
        this.$store.commit('setListOfSongs', [])
        return
      }
      getSongOfSingerName(this.$route.query.keywords)
        .then(res => {
          if (!res.length) {
            this.$store.commit('setListOfSongs', [])
            this.notify('系统暂无该歌曲', 'warning')
          } else {
            this.$store.commit('setListOfSongs', res)
          }
        })
        .catch(err => {
          console.log(err)
        })
    }
  }
}

export default mixin
