import { NextResponse } from 'next/dist/server/web/spec-extension/response'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

// 初始化 S3 客户端
// 这些环境变量需要在 Vercel 或 .env 文件中配置
const s3Client = new S3Client({
  region: process.env.S3_REGION || 'auto',
  endpoint: process.env.S3_ENDPOINT, // 如果使用的是 Cloudflare R2、腾讯云 OSS 等兼容 S3 的服务，需要配置此项
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  },
  forcePathStyle: true, // 关键配置：兼容非 AWS 的 S3 服务（如 Cloudflare R2）必须设为 true
})

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'No file received.' },
        { status: 400 }
      )
    }

    // 检查是否为图片
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'File must be an image.' },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    
    // 获取年份和月份以便按时间归档
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    
    // 生成唯一文件名以避免冲突
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`
    const fileExtension = file.name.split('.').pop() || 'png'
    
    // 项目前缀目录，可以在环境变量中配置，比如 S3_PROJECT_PREFIX="craft-website"
    const projectPrefix = process.env.S3_PROJECT_PREFIX || 'craft-website'
    
    // 最终 S3 的路径: craft-website/2026/04/xxxx.png
    const fileName = `${projectPrefix}/${year}/${month}/${uniqueSuffix}.${fileExtension}`

    const bucketName = process.env.S3_BUCKET_NAME || 'my-bucket'

    // 上传到 S3
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
      // 如果你的 Bucket 是私有的但希望图片公开访问，可以启用这个
      // ACL: 'public-read', 
    })

    await s3Client.send(command)

    // 构建图片的公共访问 URL
    // 如果你有自定义域名或 CDN 域名，请在环境变量中配置 S3_PUBLIC_DOMAIN
    const publicDomain = process.env.S3_PUBLIC_DOMAIN
    let fileUrl = ''
    
    if (publicDomain) {
      // 使用自定义 CDN 域名 (例如 https://cdn.example.com)
      fileUrl = `${publicDomain}/${fileName}`
    } else if (process.env.S3_ENDPOINT) {
      // 使用自定义 Endpoint (例如 Cloudflare R2 / 阿里云 OSS)
      fileUrl = `${process.env.S3_ENDPOINT}/${bucketName}/${fileName}`
    } else {
      // 使用默认的 AWS S3 域名格式
      fileUrl = `https://${bucketName}.s3.${process.env.S3_REGION}.amazonaws.com/${fileName}`
    }

    return NextResponse.json({
      success: true,
      url: fileUrl,
    })
  } catch (error) {
    console.error('Error uploading file to S3:', error)
    return NextResponse.json(
      { error: 'Failed to upload file to S3.' },
      { status: 500 }
    )
  }
}