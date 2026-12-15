import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { NextRequest, NextResponse } from "next/server"

export const maxDuration = 120

export async function POST(req: NextRequest) {
  const apiKey = process.env.MEI_RELAY_API_KEY?.trim()
  if (!apiKey) {
    return NextResponse.json({ error: "请在服务端设置 MEI_RELAY_API_KEY" }, { status: 503 })
  }

  try {
    const form = await req.formData()
    const photo = form.get("file")
    const clothesId = Number(form.get("clothes_id"))
    if (!(photo instanceof File) || !photo.size || !["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
      return NextResponse.json({ error: "请上传 JPG、PNG 或 WebP 照片" }, { status: 400 })
    }
    if (photo.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "照片不能超过 10 MB" }, { status: 413 })
    }
    if (!Number.isInteger(clothesId) || clothesId < 1 || clothesId > 48) {
      return NextResponse.json({ error: "无效的服装编号" }, { status: 400 })
    }

    const group = clothesId <= 16 ? "男装" : clothesId <= 32 ? "女装" : "童装"
    const reference = await readFile(join(process.cwd(), "public", "clothes", group, `${clothesId}.jpg`))
    const format = form.get("filetype") === "png" ? "png" : "jpeg"
    const color = form.get("color")
    const background = typeof color === "string" && /^(?:#[\da-f]{6}(?:,#[\da-f]{6})?|white|blue|tint|red|gray)$/i.test(color) ? color : "white"
    const payload = new FormData()
    payload.append("model", process.env.MEI_RELAY_MODEL?.trim() || "gpt-image-2")
    payload.append("image[]", photo)
    payload.append("image[]", new Blob([new Uint8Array(reference)], { type: "image/jpeg" }), "clothes.jpg")
    payload.append("size", "1024x1536")
    payload.append("quality", "low")
    payload.append("output_format", format)
    payload.append("prompt", `将第一张人像制作成竖版证件照。只参考第二张图的服装，将其自然贴合到第一张图人物的肩颈。保留第一张图人物的脸、肤色、发型和表情。背景使用 ${background}（两个色值表示从上到下渐变）。不要添加文字、边框或水印。`)
    const res = await fetch("https://meiyang886.top/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(110_000),
      body: payload,
    })

    const data = await res.json().catch(() => null)
    if (!res.ok) {
      return NextResponse.json({ error: data?.error?.message || `MEI 中转返回 HTTP ${res.status}` }, { status: 502 })
    }

    const image = data?.data?.[0]?.b64_json
    if (typeof image !== "string" || !image) {
      return NextResponse.json({ error: "模型未返回图片，请确认 MEI_RELAY_MODEL 支持图片生成" }, { status: 502 })
    }

    const buffer = Buffer.from(image, "base64")
    const mime = buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ? "image/png"
      : buffer.subarray(0, 3).toString("hex") === "ffd8ff" ? "image/jpeg"
      : null
    if (!mime) {
      return NextResponse.json({ error: "模型返回的图片格式无效" }, { status: 502 })
    }

    return NextResponse.json({ code: 0, image: buffer.toString("base64"), mime })
  } catch (err) {
    const message = err instanceof Error && err.name === "TimeoutError" ? "MEI 中转生成超时" : "换装请求失败"
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
