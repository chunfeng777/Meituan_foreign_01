/**
 * 轻量纯 TypeScript 二维码矩阵生成器（无 DOM / window 依赖，适配微信小程序）
 * 用于团购券演示二维码渲染（支持 Version 2-M，足以编码 DEMO-ONLY-86100236xxxx）。
 */

const PAD0 = 0xec
const PAD1 = 0x11

const EXP_TABLE = new Array<number>(256)
const LOG_TABLE = new Array<number>(256)
for (let i = 0; i < 8; i++) EXP_TABLE[i] = 1 << i
for (let i = 8; i < 256; i++) {
  EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8]
}
for (let i = 0; i < 255; i++) LOG_TABLE[EXP_TABLE[i]] = i

function gexp(n: number): number {
  let x = n
  while (x < 0) x += 255
  while (x >= 256) x -= 255
  return EXP_TABLE[x]
}

function glog(n: number): number {
  return LOG_TABLE[n]
}

class Poly {
  nums: number[]
  constructor(num: number[], shift: number) {
    let offset = 0
    while (offset < num.length && num[offset] === 0) offset++
    this.nums = new Array<number>(num.length - offset + shift).fill(0)
    for (let i = 0; i < num.length - offset; i++) {
      this.nums[i] = num[i + offset]
    }
  }
  multiply(e: Poly): Poly {
    const res = new Array<number>(this.nums.length + e.nums.length - 1).fill(0)
    for (let i = 0; i < this.nums.length; i++) {
      for (let j = 0; j < e.nums.length; j++) {
        res[i + j] ^= gexp(glog(this.nums[i]) + glog(e.nums[j]))
      }
    }
    return new Poly(res, 0)
  }
  mod(e: Poly): Poly {
    if (this.nums.length - e.nums.length < 0) return this
    const ratio = glog(this.nums[0]) - glog(e.nums[0])
    const res = this.nums.slice()
    for (let i = 0; i < e.nums.length; i++) {
      res[i] ^= gexp(glog(e.nums[i]) + ratio)
    }
    return new Poly(res, 0).mod(e)
  }
}

function getErrorCorrectPoly(ecLength: number): Poly {
  let a = new Poly([1], 0)
  for (let i = 0; i < ecLength; i++) {
    a = a.multiply(new Poly([1, gexp(i)], 0))
  }
  return a
}

function getBchDigit(data: number): number {
  let digit = 0
  let v = data
  while (v !== 0) {
    digit++
    v >>>= 1
  }
  return digit
}

function getBchTypeInfo(data: number): number {
  const G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | 1
  const G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1)
  let d = data << 10
  while (getBchDigit(d) - getBchDigit(G15) >= 0) {
    d ^= G15 << (getBchDigit(d) - getBchDigit(G15))
  }
  return ((data << 10) | d) ^ G15_MASK
}

/** 生成 QR Code 布尔矩阵（true 表示深色模块），采用 Version 2 / EC Level M（25×25，支持最多 28 字节） */
export function generateQrMatrix(text: string): boolean[][] {
  const typeNumber = 2
  const moduleCount = typeNumber * 4 + 17 // 25
  const totalCount = 44
  const dataCount = 28
  const ecCount = totalCount - dataCount // 16

  const bytes: number[] = []
  for (let i = 0; i < text.length; i++) {
    bytes.push(text.charCodeAt(i) & 0xff)
  }

  // Bit buffer
  const bits: number[] = []
  const put = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1)
    }
  }
  put(4, 4) // Byte mode
  put(bytes.length, 8)
  for (const b of bytes) put(b, 8)
  if (bits.length + 4 <= dataCount * 8) put(0, 4)
  while (bits.length % 8 !== 0) bits.push(0)

  const buf: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j]
    buf.push(v)
  }
  while (buf.length < dataCount) {
    buf.push(PAD0)
    if (buf.length < dataCount) buf.push(PAD1)
  }

  const rsPoly = getErrorCorrectPoly(ecCount)
  const rawPoly = new Poly(buf, ecCount)
  const modPoly = rawPoly.mod(rsPoly)
  const ecBytes: number[] = []
  for (let i = 0; i < ecCount; i++) {
    const idx = i + modPoly.nums.length - ecCount
    ecBytes.push(idx >= 0 ? modPoly.nums[idx] : 0)
  }
  const codewords = [...buf, ...ecBytes]

  const modules: (boolean | null)[][] = Array.from({ length: moduleCount }, () =>
    Array<boolean | null>(moduleCount).fill(null),
  )

  const setupProbe = (row: number, col: number) => {
    for (let r = -1; r <= 7; r++) {
      if (row + r < 0 || row + r >= moduleCount) continue
      for (let c = -1; c <= 7; c++) {
        if (col + c < 0 || col + c >= moduleCount) continue
        modules[row + r][col + c] =
          (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
          (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
      }
    }
  }

  setupProbe(0, 0)
  setupProbe(moduleCount - 7, 0)
  setupProbe(0, moduleCount - 7)

  // Alignment pattern for Version 2 at (18, 18)
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      modules[18 + r][18 + c] =
        r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0)
    }
  }

  // Timing pattern
  for (let i = 8; i < moduleCount - 8; i++) {
    if (modules[i][6] === null) modules[i][6] = i % 2 === 0
    if (modules[6][i] === null) modules[6][i] = i % 2 === 0
  }

  // Type info (EC Level M = 0, mask = 2 -> (r % 3 === 0))
  const maskPattern = 2
  const typeBits = getBchTypeInfo((0 << 3) | maskPattern)
  for (let i = 0; i < 15; i++) {
    const mod = ((typeBits >> i) & 1) === 1
    if (i < 6) modules[i][8] = mod
    else if (i < 8) modules[i + 1][8] = mod
    else modules[moduleCount - 15 + i][8] = mod

    if (i < 8) modules[8][moduleCount - i - 1] = mod
    else if (i < 9) modules[8][15 - i] = mod
    else modules[8][15 - i - 1] = mod
  }
  modules[moduleCount - 8][8] = true

  // Map data
  let inc = -1
  let row = moduleCount - 1
  let bitIdx = 7
  let byteIdx = 0
  for (let col = moduleCount - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1
    while (true) {
      for (let c = 0; c < 2; c++) {
        if (modules[row][col - c] === null) {
          let dark = false
          if (byteIdx < codewords.length) {
            dark = ((codewords[byteIdx] >>> bitIdx) & 1) === 1
          }
          if ((col - c) % 3 === 0) dark = !dark
          modules[row][col - c] = dark
          bitIdx--
          if (bitIdx === -1) {
            byteIdx++
            bitIdx = 7
          }
        }
      }
      row += inc
      if (row < 0 || row >= moduleCount) {
        row -= inc
        inc = -inc
        break
      }
    }
  }

  return modules.map((r) => r.map((cell) => Boolean(cell)))
}
