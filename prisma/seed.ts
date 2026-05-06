import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // 清理现有数据
  await prisma.order.deleteMany({})
  await prisma.product.deleteMany({})
  await prisma.category.deleteMany({})
  // 注意：如果是初次运行，可能会删除已有的 User，您可以根据需要调整
  // await prisma.user.deleteMany({})

  // 1. 初始化管理员账户
  const adminPassword = await bcrypt.hash("admin123", 10);
  
  // 避免 email 唯一性冲突，如果原来有个 admin@admin.com 的老数据，先把它删了或者忽略它
  await prisma.user.deleteMany({
    where: { email: "admin@admin.com" }
  });

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      email: "admin@admin.com",
      password: adminPassword,
      name: "超级管理员",
      role: "ADMIN",
    },
  });
  console.log('✅ Created default admin user: admin / admin123')


  // 2. 插入分类数据
  const categories = [
    { id: 1, name: '手串', sort: 1 },
    { id: 2, name: '茶具', sort: 2 },
    { id: 3, name: '香道', sort: 3 },
    { id: 4, name: '摆件', sort: 4 },
    { id: 5, name: '装饰画', sort: 5 }
  ]

  for (const c of categories) {
    await prisma.category.create({
      data: c
    })
  }

  const products = [
    {
      name: '小叶紫檀佛珠手串',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1528319355578-ebbbc586afac?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1601824096525-954268b9eb72?auto=format&fit=crop&q=80&w=800'
      ]),
      price: 1299,
      originalPrice: 1599,
      material: '印度小叶紫檀',
      dimensions: '18mm / 13颗',
      stock: 50,
      description: '选用百年印度老料，密度高，油性足，盘玩包浆极快。每一颗都经过精心打磨，呈现如玉般的温润质感。',
      categoryId: 1, // 手串
      isFeatured: true
    },
    {
      name: '景德镇手绘青花瓷茶具套装',
      images: JSON.stringify(['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=800']),
      price: 880,
      originalPrice: 980,
      material: '高白泥/陶瓷',
      dimensions: '一壶四杯/容量200ml',
      stock: 20,
      description: '景德镇非遗传承人手绘，青花发色纯正，线条流畅。茶具轻薄透光，品茗首选。',
      categoryId: 2, // 茶具
      isFeatured: true
    },
    {
      name: '沉香线香 (芽庄红土)',
      images: JSON.stringify(['https://images.unsplash.com/photo-1512917860049-18d416baa831?auto=format&fit=crop&q=80&w=800']),
      price: 560,
      originalPrice: 650,
      material: '天然沉香粉/天然粘粉',
      dimensions: '20g / 约60支',
      stock: 100,
      description: '精选越南芽庄红土沉香，香气清雅甜润，穿透力强，适合品茗、静坐、阅读时使用。',
      categoryId: 3, // 香道
      isFeatured: false
    },
    {
      name: '太湖石微缩案头摆件',
      images: JSON.stringify(['https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=800']),
      price: 2300,
      originalPrice: 2800,
      material: '天然太湖石',
      dimensions: '高25cm 宽15cm',
      stock: 5,
      description: '太湖石以瘦、皱、漏、透为美，此件案头摆件造型独特，浑然天成，充满文人雅趣。',
      categoryId: 4, // 摆件
      isFeatured: true
    },
    {
      name: '《千里江山图》复刻装饰画',
      images: JSON.stringify(['https://images.unsplash.com/photo-1567266565446-d9c40ccf59a4?auto=format&fit=crop&q=80&w=800']),
      price: 450,
      originalPrice: 550,
      material: '艺术微喷/实木画框',
      dimensions: '120cm x 40cm',
      stock: 30,
      description: '高清艺术微喷技术，完美还原《千里江山图》的青绿色彩与细节，配以优质实木画框，典雅大气。',
      categoryId: 5, // 装饰画
      isFeatured: true
    }
  ]

  for (const p of products) {
    await prisma.product.create({
      data: p
    })
  }

  console.log('Seeded database with ' + products.length + ' products')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
