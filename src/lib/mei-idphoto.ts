import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { NextRequest, NextResponse } from "next/server"
import sharp from "sharp"

const BACKGROUNDS: Record<string, string> = {
  white: "#FFFFFF",
  blue: "#3B82F6",
  tint: "#93C5FD",
  red: "#EF4444",
  gray: "#7C7D8A",
}

export async function editIdPhoto(req: NextRequest, changeClothes: boolean) {
  const apiKey = req.headers.get("x-api-key")?.trim() || process.env.MEI_RELAY_API_KEY?.trim()
  if (!apiKey) {
    return NextResponse.json({ error: "请先填写 MEI 中转 API Key" }, { status: 401 })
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
    if (changeClothes && (!Number.isInteger(clothesId) || clothesId < 1 || clothesId > 48)) {
      return NextResponse.json({ error: "无效的服装编号" }, { status: 400 })
    }

    const format = form.get("filetype") === "png" ? "png" : "jpeg"
    const color = form.get("color")
    const background = typeof color === "string" && /^#[\da-f]{6}(?:,#[\da-f]{6})?$/i.test(color)
      ? color
      : (typeof color === "string" && Object.hasOwn(BACKGROUNDS, color) ? BACKGROUNDS[color] : BACKGROUNDS.white)
    const payload = new FormData()
    payload.append("model", process.env.MEI_RELAY_MODEL?.trim() || "gpt-image-2")
    payload.append("image[]", photo)
    if (changeClothes) {
      const group = clothesId <= 16 ? "男装" : clothesId <= 32 ? "女装" : "童装"
      const reference = await readFile(join(process.cwd(), "public", "clothes", group, `${clothesId}.jpg`))
      payload.append("image[]", new Blob([new Uint8Array(reference)], { type: "image/jpeg" }), "clothes.jpg")
    }
    payload.append("size", "1024x1536")
    payload.append("quality", "low")
    payload.append("output_format", format)
    const clothing = changeClothes
      ? "只参考第二张图的服装，将其自然贴合到第一张图人物的肩颈。"
      : "保留原照的服装及配饰，只调整构图和背景。"
    payload.append("prompt", `将第一张人像制作成竖版证件照，头肩居中，头顶和左右留出适量空间。${clothing}保留人物五官、肤色、发型和表情。背景使用 ${background}（两个色值表示从上到下渐变）。不要添加文字、边框或水印。`)
    const res = await fetch("https://meiyang886.top/v1/images/edits", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      redirect: "error",
      signal: AbortSignal.timeout(110_000),
      body: payload,
    })

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json({ error: "MEI 中转密钥无效或没有图片编辑权限" }, { status: res.status })
    }
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      return NextResponse.json({ error: data?.error?.message || `MEI 中转返回 HTTP ${res.status}` }, { status: 502 })
    }

    const image = data?.data?.[0]?.b64_json
    if (typeof image !== "string" || !image) {
      return NextResponse.json({ error: "模型未返回图片，请确认 MEI_RELAY_MODEL 支持图片生成" }, { status: 502 })
    }

    const buffer = await sharp(Buffer.from(image, "base64"))
      .resize(295, 413, { fit: "cover" })
      .withMetadata({ density: 300 })
      .toFormat(format)
      .toBuffer()
    return NextResponse.json({ code: 0, image: buffer.toString("base64"), mime: `image/${format}` })
  } catch (err) {
    const message = err instanceof Error && err.name === "TimeoutError" ? "MEI 中转生成超时" : "图片处理失败"
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
