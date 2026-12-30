<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import {
  Button as Btn,
  Drawer,
  Input as Field,
  Select as Pick,
  Switch as Toggle,
  Alert,
  Checkbox,
  InputNumber as Num,
  Textarea,
  message,
  Empty,
} from 'ant-design-vue'
import { PlusOutlined, ReloadOutlined, ShoppingOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { api, SessionExpired, type Product, type Batch, type Draft, type Catalog } from '../../api'
import './products.css'

const emit = defineEmits<{ expired: [] }>()
const media = matchMedia('(max-width: 760px)')
const phone = ref(media.matches)
const resize = () => (phone.value = media.matches)
const catalog = ref<Catalog>({ version: 0, items: [], categories: [] })
const busy = ref(false),
  error = ref(''),
  loaded = ref(false),
  query = ref(''),
  filter = ref('全部商品'),
  category = ref(''),
  status = ref('')
const panel = ref(''),
  chosen = ref<string[]>([]),
  price = ref(0),
  target = ref(''),
  catName = ref('')
const categories = ref<Catalog['categories']>([]),
  renaming = ref(-1)
const kinds = { FOOD: '外卖商品', DEAL: '团购套餐', INFO: '展示型商品' }
const states = { LIVE: '已上架', OFF: '已下架', SOLD: '已售罄', HIDDEN: '分类隐藏', REVIEW: '待审核' }
const info = ['二手车买卖', '二手易货', '招工找工', '华人租房']
const tabs = ['全部商品', ...Object.values(kinds), '审核记录']
const actions: Record<Batch['action'], string> = {
  TODAY: '今日售罄',
  SOLD: '持续售罄',
  RESTORE: '解除售罄',
  UNLIST: '下架',
  LIST: '上架',
  MOVE: '移动分类',
  PRICE: '批量改价',
  TOP: '置顶',
}
const options = (list: string[]) => list.map((value) => ({ value, label: value }))
const categoryNames = computed(() => catalog.value.categories.map((c) => c.name))
const names = computed(() => [
  ...new Set([...categoryNames.value, ...catalog.value.items.map((p) => p.category)]),
])
const usd = (n: number) => '$' + (n / 100).toFixed(2)
const inventory = (n: number) => (n === -1 ? '不限' : String(n))
function label(p: Product) {
  return p.review === 'REJECTED' ? '已驳回' : states[p.status]
}
let midnight: number
function scheduleRefresh() {
  const delay = 86400000 - ((Date.now() + 10800000) % 86400000) + 1000
  midnight = window.setTimeout(() => {
    if (!panel.value && !busy.value) void reload()
    scheduleRefresh()
  }, delay)
}
const visible = computed(() =>
  catalog.value.items.filter(
    (p) =>
      (filter.value === tabs[0] ||
        filter.value === kinds[p.kind] ||
        (filter.value === '审核记录' && p.kind === 'INFO')) &&
      (!category.value || category.value === p.category) &&
      (!status.value || states[p.status] === status.value) &&
      (p.name + ' ' + p.id).toLowerCase().includes(query.value.trim().toLowerCase()),
  ),
)
const marked = computed(() => visible.value.filter((p) => chosen.value.includes(p.id)))
watch([query, category, status], () => {
  chosen.value = []
})
const all = computed(() => visible.value.length > 0 && marked.value.length === visible.value.length)
function clearFilters() {
  filter.value = tabs[0]
  query.value = category.value = status.value = ''
  chosen.value = []
}
function close() {
  if (!busy.value) {
    panel.value = ''
    error.value = ''
  }
}
async function run(fn: () => Promise<Catalog>, notice = '') {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    catalog.value = await fn()
    loaded.value = true
    chosen.value = []
    panel.value = ''
    if (notice) message.success(notice)
  } catch (e) {
    if (e instanceof SessionExpired) emit('expired')
    else
      error.value =
        e instanceof TypeError || e instanceof DOMException
          ? '通信异常，请重新加载核对结果'
          : e instanceof Error
            ? e.message
            : '操作失败'
  } finally {
    busy.value = false
  }
}
function reload() {
  return run(api.catalog)
}
onMounted(() => {
  scheduleRefresh()
  media.addEventListener('change', resize)
  void reload()
})
onUnmounted(() => {
  clearTimeout(midnight)
  media.removeEventListener('change', resize)
})
function start(name: string) {
  error.value = ''
  panel.value = name
}
const blank = (): Draft => ({
  id: '',
  version: catalog.value.version,
  kind: 'FOOD',
  name: '',
  image: '',
  description: '',
  original: 0,
  price: 0,
  stock: 0,
  groups: [],
  category: categoryNames.value[0] || '',
  listed: false,
})
const draft = ref<Draft>(blank())
const preview = ref(false)
function editor(p?: Product, copy = false, view = false) {
  const d = blank()
  if (p) {
    const { name, kind, price, original, image, description, groups, category, stock } = p
    Object.assign(d, {
      name,
      kind,
      price,
      original,
      image,
      description,
      category,
      stock,
      groups: JSON.parse(JSON.stringify(groups)),
      id: copy ? '' : p.id,
      listed: !copy && p.listed && kind !== 'INFO',
    })
    if (copy) d.name = name.slice(0, 55) + ' 副本'
  } else if (filter.value === '团购套餐') d.kind = 'DEAL'
  else if (['展示型商品', '审核记录'].includes(filter.value)) {
    d.kind = 'INFO'
    d.category = info[0]
  }
  draft.value = d
  preview.value = view
  start(view ? '商品预览' : d.id ? '编辑商品' : '新增商品')
}
function kindChange() {
  draft.value.category = draft.value.kind === 'INFO' ? info[0] : categoryNames.value[0] || ''
}
async function picture(event: Event) {
  const el = event.target as HTMLInputElement,
    file = el.files?.[0]
  el.value = ''
  if (!file) return
  busy.value = true
  error.value = ''
  try {
    if (file.size > 10000000 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw Error()
    const img = await createImageBitmap(file)
    const canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d')!
    const side = Math.min(img.width, img.height)
    for (const size of [640, 480, 320, 240]) {
      canvas.width = canvas.height = size
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, size, size)
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      const data = canvas.toDataURL('image/jpeg', 0.8)
      if (data.length <= 65000) {
        draft.value.image = data
        img.close()
        return
      }
    }
    img.close()
    throw Error()
  } catch {
    error.value = '请选择 10 MB 以内可读取的 JPG、PNG 或 WebP 图片'
  } finally {
    busy.value = false
  }
}
function save() {
  const d = draft.value
  d.name = d.name.trim()
  d.description = d.description.trim()
  d.category = d.category.trim()
  if (!d.name || !d.category) {
    error.value = '请填写商品名称和分类'
    return
  }
  if (
    d.kind !== 'INFO' &&
    d.groups.some(
      (g) =>
        !g.name.trim() ||
        !g.choices.length ||
        g.choices.some((c) => !c.name.trim() || c.stock == null) ||
        !g.max ||
        g.max > g.choices.length,
    )
  ) {
    error.value = '请补全规格名称、选项、库存及可选数量'
    return
  }
  if (d.kind === 'INFO') Object.assign(d, { groups: [], listed: false, stock: -1, original: 0 })
  if ((d.listed || d.kind === 'INFO') && (!d.image || !d.description)) {
    error.value = '请上传主图并填写商品说明'
    return
  }
  if (d.kind !== 'INFO' && (d.stock == null || !d.price || (d.original && d.original < d.price))) {
    error.value = '请检查库存与售价，原价不可低于售价'
    return
  }
  void run(() => api.saveProduct(d), d.kind === 'INFO' ? '已提交审核' : '商品已保存').then(() => {
    if (!error.value) clearFilters()
  })
}
function addGroup() {
  draft.value.groups.push({
    name: '',
    mandatory: true,
    max: 1,
    choices: [{ name: '', extra: 0, stock: -1, selected: false }],
  })
}
let originalRows = new Set<Catalog['categories'][number]>()
function manage() {
  categories.value = catalog.value.categories.map((c) => ({ ...c }))
  originalRows = new Set(categories.value)
  renaming.value = -1
  catName.value = ''
  start('店内分类')
}
function saveCats() {
  const i = renaming.value,
    from = categories.value[i]?.name || '',
    to = i >= 0 ? catName.value.trim() : ''
  const rows = categories.value.map((c, n) => ({ ...c, name: n === i ? to : c.name.trim() }))
  if (rows.some((c) => !c.name)) {
    error.value = '分类名称不能为空'
    return
  }
  void run(
    () =>
      api.editCategories({
        version: catalog.value.version,
        categories: rows,
        renameFrom: from === to ? '' : from,
        renameTo: from === to ? '' : to,
      }),
    '分类已更新',
  ).then(() => {
    if (!error.value) category.value = ''
  })
}
const batchAction = ref<Batch['action']>('TODAY'),
  batchItems = ref<Product[]>([])
function prepare(action: Batch['action'], p?: Product) {
  batchItems.value = p ? [p] : marked.value
  if (!batchItems.value.length) return
  if (batchItems.value.length > 200) return message.warning('单次最多选择 200 件，请缩小筛选范围')
  batchAction.value = action
  price.value = 0
  target.value = ''
  start(actions[action])
}
function apply() {
  const action = batchAction.value
  if ((action === 'PRICE' && !price.value) || (action === 'MOVE' && !target.value)) {
    error.value = '请补全批量设置'
    return
  }
  void run(
    () =>
      api.batch({
        version: catalog.value.version,
        ids: batchItems.value.map((p) => p.id),
        action,
        price: price.value,
        category: target.value,
      }),
    '已更新 ' + batchItems.value.length + ' 件商品',
  )
}
const isEdit = computed(() => ['商品预览', '新增商品', '编辑商品'].includes(panel.value))
const money = (v: unknown) => Math.round(Number(v) * 100)
</script>
<template>
  <main class="products">
    <div class="row">
      <h1>商品管理</h1>
      <div class="tools">
        <Btn aria-label="刷新商品" :loading="busy" @click="reload"><ReloadOutlined /></Btn
        ><Btn :disabled="!loaded" @click="manage">店内分类</Btn
        ><Btn type="primary" :disabled="!loaded" @click="editor()"><PlusOutlined />新增商品</Btn>
      </div>
    </div>
    <Alert v-if="error && !panel" :message="error" type="warning" />
    <section v-if="loaded" class="catalog">
      <nav>
        <button
          v-for="t in tabs"
          :key="t"
          :class="{ chosen: t === filter }"
          @click="
            filter = t; chosen = []
          "
        >
          {{ t }}
        </button>
      </nav>
      <div class="tools filters">
        <Field v-model:value="query" placeholder="搜索名称 / 商品编号" allow-clear
          ><template #prefix><SearchOutlined /></template
        ></Field>
        <Pick v-model:value="category" :options="[{ value: '', label: '全部分类' }, ...options(names)]" />
        <Pick
          v-model:value="status"
          :options="[{ value: '', label: '全部状态' }, ...options(Object.values(states))]"
        />
      </div>
      <div class="bulk">
        <Checkbox
          :checked="all"
          :indeterminate="!all && !!marked.length"
          @change="chosen = all ? [] : visible.map((p) => p.id)"
          >全选 · {{ marked.length }} / {{ visible.length }}</Checkbox
        >
        <div v-if="marked.length" class="tools">
          <Btn
            v-for="a in ['TODAY', 'SOLD', 'RESTORE', 'LIST', 'UNLIST', 'MOVE', 'PRICE'] as const"
            :key="a"
            size="small"
            @click="prepare(a)"
            >{{ actions[a] }}</Btn
          >
        </div>
        <small v-else>选择商品后可批量调整库存状态、价格和分类</small>
      </div>
      <div v-if="!phone && visible.length" class="product-line table-title">
        <span>商品信息</span><span>分类 / 规格</span><span>售价</span><span>库存</span><span>状态</span
        ><span>操作</span>
      </div>
      <div v-for="p in visible" :key="p.id" class="product-line">
        <div class="product-name">
          <Checkbox
            :checked="chosen.includes(p.id)"
            @change="chosen = chosen.includes(p.id) ? chosen.filter((id) => id !== p.id) : [...chosen, p.id]"
          />
          <button class="photo-button" @click="editor(p, false, true)">
            <img v-if="p.image" :src="p.image" alt="" /><ShoppingOutlined v-else />
          </button>
          <div>
            <button class="item-title" @click="editor(p, false, true)">{{ p.name }}</button
            ><small>{{ kinds[p.kind] }} · {{ p.id.slice(-8) }}</small
            ><small>{{
              new Date(p.updated).toLocaleString('zh-CN', { timeZone: 'Africa/Mogadishu' })
            }}</small>
          </div>
        </div>
        <div class="class-name">
          {{ p.category }} <small v-if="p.groups.length">{{ p.groups.map((g) => g.name).join(' / ') }}</small>
        </div>
        <div>
          <b>{{ p.kind === 'INFO' && !p.price ? '面议' : usd(p.price) }}</b>
          <del v-if="p.original > p.price">{{ usd(p.original) }}</del>
        </div>
        <span>{{ p.kind === 'INFO' ? '—' : (phone ? '库存 ' : '') + inventory(p.stock) }}</span>
        <div class="state">
          <span :class="p.status">{{ label(p) }}</span
          ><small v-if="p.until">{{ p.until.startsWith('9999') ? '持续售罄' : '今日售罄' }}</small>
          <Toggle
            v-if="p.kind !== 'INFO' || p.review === 'APPROVED'"
            :checked="p.listed"
            :disabled="busy"
            size="small"
            @change="prepare(p.listed ? 'UNLIST' : 'LIST', p)"
          />
        </div>
        <div class="tools operations">
          <button @click="editor(p)">编辑</button><button @click="editor(p, true)">复制</button
          ><template v-if="p.kind !== 'INFO'"
            ><button @click="prepare('TOP', p)">置顶</button
            ><button v-if="p.until" @click="prepare('RESTORE', p)">恢复</button
            ><button v-else @click="prepare('TODAY', p)">今日售罄</button></template
          >
        </div>
      </div>
      <Empty v-if="!visible.length" description="暂无符合条件的商品"
        ><Btn @click="clearFilters">清除筛选</Btn></Empty
      >
    </section>
    <Drawer
      :open="!!panel"
      :title="panel"
      :placement="phone ? 'bottom' : 'right'"
      :height="phone ? '92dvh' : undefined"
      :width="530"
      :closable="!busy"
      @close="close"
    >
      <div class="product-form">
        <template v-if="isEdit">
          <template v-if="preview"
            ><img v-if="draft.image" class="large-img" :src="draft.image" alt="商品主图" />
            <h2>{{ draft.name }}</h2>
            <b
              >{{ draft.price ? usd(draft.price) : '面议' }}
              <del v-if="draft.original">{{ usd(draft.original) }}</del></b
            ><span>{{ draft.category }} · {{ draft.description }}</span>
            <div v-for="g in draft.groups" :key="g.name">
              <b>{{ g.name }} · {{ g.mandatory ? '必选' : '可选' }} · 最多 {{ g.max }} 项</b>
              <div v-for="o in g.choices" :key="o.name">
                {{ o.name }} {{ o.selected ? '（默认）' : '' }} +{{ usd(o.extra) }} · 库存
                {{ inventory(o.stock) }}
              </div>
            </div>
          </template>
          <template v-else>
            <label class="upload"
              ><img v-if="draft.image" :src="draft.image" alt="主图" /><PlusOutlined v-else />{{
                draft.image ? '更换主图' : '选择商品主图'
              }}<input type="file" accept="image/png,image/webp,image/jpeg" hidden @change="picture"
            /></label>
            <label
              >商品名称<Field v-model:value="draft.name" :maxlength="60" placeholder="填写商品名称"
            /></label>
            <div class="pair">
              <label
                >商品类型<Pick
                  v-model:value="draft.kind"
                  :disabled="!!draft.id"
                  :options="Object.entries(kinds).map(([value, label]) => ({ value, label }))"
                  @change="kindChange"
              /></label>
              <label
                >分类<Pick
                  v-if="draft.kind === 'INFO'"
                  v-model:value="draft.category"
                  :options="options(info)" /><template v-else
                  ><Field
                    v-model:value="draft.category"
                    list="categories"
                    placeholder="选择或新建分类" /><datalist id="categories">
                    <option v-for="n in categoryNames" :key="n" :value="n" /></datalist></template
              ></label>
            </div>
            <label
              >{{
                draft.kind === 'DEAL'
                  ? '套餐内容、份数、有效期及退款规则'
                  : draft.kind === 'INFO'
                    ? '所在地区及信息说明'
                    : '商品说明'
              }}<Textarea v-model:value="draft.description" :rows="3" :maxlength="500"
            /></label>
            <div class="pair">
              <label
                >{{ draft.kind === 'INFO' ? '参考价（0 表示面议）' : '售价' }} USD<Num
                  :value="draft.price / 100"
                  :min="0"
                  :precision="2"
                  @change="(v) => (draft.price = money(v))"
              /></label>
              <label v-if="draft.kind !== 'INFO'"
                >原价 USD（选填）<Num
                  :value="draft.original ? draft.original / 100 : undefined"
                  :min="0"
                  :precision="2"
                  @change="(v) => (draft.original = money(v))"
              /></label>
            </div>
            <template v-if="draft.kind !== 'INFO'">
              <div class="row">
                <label
                  >商品库存<Num
                    v-if="draft.stock !== -1"
                    v-model:value="draft.stock"
                    :precision="0"
                    :min="0" /></label
                ><Checkbox :checked="draft.stock === -1" @change="draft.stock = draft.stock === -1 ? 0 : -1"
                  >不限量</Checkbox
                >
              </div>
              <div class="row">
                <h3>规格与加料</h3>
                <Btn :disabled="draft.groups.length >= 8" @click="addGroup">＋ 新增规格组</Btn>
              </div>
              <div class="group" v-for="(g, i) in draft.groups" :key="i">
                <div class="row">
                  <Field v-model:value="g.name" placeholder="组名，如份量、辣度" /><button
                    @click="draft.groups.splice(i, 1)"
                  >
                    移除组
                  </button>
                </div>
                <div class="row">
                  <Checkbox v-model:checked="g.mandatory">必选</Checkbox
                  ><label
                    >最多可选（1 为单选）<Num v-model:value="g.max" :min="1" :max="20" :precision="0"
                  /></label>
                </div>
                <div class="choice" v-for="(c, j) in g.choices" :key="j">
                  <div class="row">
                    <Field v-model:value="c.name" placeholder="选项名称" /><Checkbox
                      v-model:checked="c.selected"
                      >默认</Checkbox
                    ><button @click="g.choices.splice(j, 1)">移除</button>
                  </div>
                  <div class="pair">
                    <label
                      >加价 USD<Num
                        :value="c.extra / 100"
                        :min="0"
                        :precision="2"
                        @change="(v) => (c.extra = money(v))" /></label
                    ><label>库存（-1 不限）<Num v-model:value="c.stock" :min="-1" :precision="0" /></label>
                  </div>
                </div>
                <Btn
                  :disabled="g.choices.length >= 20"
                  @click="g.choices.push({ name: '', extra: 0, stock: -1, selected: false })"
                  >＋ 添加选项</Btn
                >
              </div>
              <div class="row">上架销售<Toggle v-model:checked="draft.listed" /></div> </template
            ><Alert v-else message="仅展示信息。提交后进入平台审核，不能直接上架或交易。"
          /></template>
        </template>
        <template v-else-if="panel === '店内分类'">
          <small>从上至下为菜单顺序。隐藏后关联商品暂停展示，删除前请先移走商品。</small>
          <div v-for="(c, i) in categories" :key="i" class="catrow">
            <Field v-if="i === renaming" v-model:value="catName" /><Field
              v-else-if="!originalRows.has(c)"
              v-model:value="c.name"
              placeholder="新分类名称"
            /><button
              v-else
              :disabled="renaming !== -1"
              @click="
                renaming = i; catName = c.name
              "
            >
              {{ c.name }} ✎
            </button>
            <Toggle v-model:checked="c.visible" /><button
              :disabled="!i || renaming !== -1"
              @click="categories.splice(i - 1, 0, ...categories.splice(i, 1))"
            >
              ↑</button
            ><button :disabled="renaming !== -1" @click="categories.splice(i, 1)">删除</button>
          </div>
          <small>点击已有分类名称可改名，每次保存可修改一个分类名称。</small
          ><Btn @click="categories.push({ name: '', visible: true })">＋ 添加分类</Btn></template
        >
        <template v-else-if="panel">
          <h3>确认{{ panel }} {{ batchItems.length }} 件商品？</h3>
          <div v-for="p in batchItems" :key="p.id">{{ p.name }} · {{ label(p) }}</div>
          <label v-if="batchAction === 'PRICE'"
            >统一售价 USD<Num :min="0" :precision="2" @change="(v) => (price = money(v))"
          /></label>
          <Pick v-if="batchAction === 'MOVE'" v-model:value="target" :options="options(categoryNames)" />
          <small v-if="batchAction === 'TODAY'">摩加迪沙时间次日 00:00 自动解除，不改变实际库存。</small>
          <small v-if="batchAction === 'RESTORE'">解除售罄不补货，也不会自动上架已下架商品。</small>
        </template>
        <Alert v-if="error" type="warning" :message="error" />
      </div>
      <template #footer
        ><div class="tools">
          <Btn :disabled="busy" @click="close">取消</Btn
          ><Btn v-if="isEdit && panel !== '商品预览'" @click="preview = !preview">{{
            preview ? '返回编辑' : '预览'
          }}</Btn
          ><Btn
            v-if="panel !== '商品预览'"
            type="primary"
            :loading="busy"
            @click="isEdit ? save() : panel === '店内分类' ? saveCats() : apply()"
            >{{ isEdit && draft.kind === 'INFO' ? '提交审核' : '确认保存' }}</Btn
          >
        </div></template
      >
    </Drawer>
  </main>
</template>
