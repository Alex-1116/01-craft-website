import { NextResponse } from "next/server"
import { prisma } from "@/libs/db"
import { OrderService } from "@/services/order"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const ids = searchParams.get("ids")

    if (!ids) {
      return NextResponse.json(
        { error: "Order IDs are required" },
        { status: 400 }
      )
    }

    const idArray = ids.split(",")
    const orders = await OrderService.client.getOrdersByIds(idArray)

    return NextResponse.json(orders)
  } catch (error) {
    console.error("Failed to fetch orders:", error)
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { 
      productId, 
      quantity, 
      unitPrice, 
      totalPrice, 
      customerName, 
      phone, 
      address, 
      notes 
    } = body

    if (!productId || !quantity || !customerName || !phone || !address) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // 在实际应用中，这里应该开启事务来减库存
    // 但作为演示项目，我们只创建订单
    const order = await prisma.order.create({
      data: {
        productId,
        quantity,
        unitPrice,
        totalPrice,
        customerName,
        phone,
        address,
        notes,
        status: "PENDING"
      },
    })

    return NextResponse.json(order)
  } catch (error) {
    console.error("Failed to create order:", error)
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    )
  }
}
