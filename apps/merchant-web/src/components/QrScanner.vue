<script setup lang="ts">
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ScanOutlined } from '@ant-design/icons-vue'
import { Button as AButton } from 'ant-design-vue'
const emit=defineEmits<{scan:[string]}>()
const video=ref<HTMLVideoElement>(),active=ref(false),message=ref('')
let stream:MediaStream|undefined, generation=0, timer=0
function stop(){
  generation++
  clearTimeout(timer)
  stream?.getTracks().forEach(track=>track.stop())
  stream=undefined
  if(video.value)video.value.srcObject=null
  active.value=false
}
async function start(){
  stop()
  const current=generation
  message.value=''
  if(!navigator.mediaDevices?.getUserMedia){message.value='请使用 HTTPS 页面并在支持摄像头的浏览器中打开，或手动输入。';return}
  active.value=true
  try{
    const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
    if(current!==generation){media.getTracks().forEach(track=>track.stop());return}
    stream=media
    await nextTick()
    if(!video.value)return
    video.value.srcObject=media
    await video.value.play()
    const {default:decode}=await import('jsqr')
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
    if(!ctx)throw Error()
    function read(){
      const frame=video.value
      if(current!==generation||!frame||!ctx)return
      if(frame.readyState>=2&&frame.videoWidth){
        const scale=Math.min(1,720/frame.videoWidth)
        canvas.width=Math.round(frame.videoWidth*scale)
        canvas.height=Math.round(frame.videoHeight*scale)
        ctx.drawImage(frame,0,0,canvas.width,canvas.height)
        const pixels=ctx.getImageData(0,0,canvas.width,canvas.height)
        const result=decode(pixels.data,pixels.width,pixels.height)
        if(result){stop();emit('scan',result.data.trim());return}
      }
      timer=window.setTimeout(read,160)
    }
    read()
  }catch(e){if(current===generation){stop();message.value=e instanceof DOMException&&e.name==='NotAllowedError'?'摄像头权限被拒绝，可在浏览器设置中允许或手动输入。':'摄像头不可用，请重试或手动输入。'}}
}
function hidden(){if(document.hidden)stop()}
onMounted(()=>document.addEventListener('visibilitychange',hidden))
onBeforeUnmount(()=>{stop();document.removeEventListener('visibilitychange',hidden)})
</script>
<template><div class="scanner">
<a-button v-if="!active" @click="start"><ScanOutlined/> 打开摄像头扫码</a-button>
<template v-else><video ref="video" autoplay muted playsinline/><a-button @click="stop">关闭摄像头，手动输入</a-button></template>
<p v-if="message" role="alert">{{message}}</p></div></template>
<style scoped>.scanner{margin:12px 0}.scanner video{display:block;width:100%;max-height:42vh;background:#151713;border-radius:12px;margin-bottom:8px}</style>
