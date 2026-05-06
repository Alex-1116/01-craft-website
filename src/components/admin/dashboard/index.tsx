"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import {
  Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import {
  FileText, ShoppingBag, Truck, Package,
  HelpCircle, Phone, ArrowRight, RefreshCw, AlertCircle, PlusCircle, Tags, Users, Store
} from "lucide-react";

// Mock Data
const trendData = [
  { date: '2024-05-21', orders: 15, amount: 8000000 },
  { date: '2024-05-26', orders: 20, amount: 12000000 },
  { date: '2024-05-31', orders: 50, amount: 20000000 },
  { date: '2024-06-10', orders: 55, amount: 11000000 },
  { date: '2024-06-15', orders: 80, amount: 22000000 },
  { date: '2024-06-20', orders: 75, amount: 21000000 },
];

const pieData = [
  { name: '手串', value: 40, color: '#f97316' },
  { name: '茶具', value: 25, color: '#38bdf8' },
  { name: '香道', value: 15, color: '#8b5cf6' },
  { name: '摆件', value: 12, color: '#6366f1' },
  { name: '装饰画', value: 8, color: '#fbbf24' },
];

export function DashboardLayout() {
  return (
    <div className="space-y-4">
      {/* Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* 今日数据 */}
        <Card className="lg:col-span-8 flex flex-col p-4 ring-0">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-emerald-500 rounded-full" />
              <h2 className="text-base font-bold text-gray-700">今日数据</h2>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 cursor-pointer hover:text-primary"><RefreshCw className="w-3 h-3" /> 系统流程</span>
              <span className="flex items-center gap-1 cursor-pointer hover:text-primary">数据大屏 <ArrowRight className="w-3 h-3" /></span>
            </div>
          </CardTitle>

          <CardContent className="grid grid-cols-2 md:grid-cols-5 gap-4 flex-1 p-0">
            {[
              { title: '新增订单 (笔)', value: '52', sub: '昨日: 35', bg: 'bg-emerald-50', color: 'text-emerald-600' },
              { title: '下单金额 (元)', value: '2498.6', sub: '昨日: 356.52', bg: 'bg-blue-50', color: 'text-blue-600' },
              { title: '客单价 (元)', value: '28.93', sub: '昨日: 32', bg: 'bg-amber-50', color: 'text-amber-600' },
              { title: '未支付订单 (笔)', value: '0', sub: '昨日: 0', bg: 'bg-rose-50', color: 'text-rose-600' },
              { title: '新增客户 (人)', value: '52', sub: '昨日: 35', bg: 'bg-emerald-50', color: 'text-emerald-600' },
            ].map((item, i) => (
              <Card key={i} className={`border-none shadow-sm p-0 ring-0 ${item.bg} h-full flex flex-col justify-center`}>
                <CardContent className="p-4">
                  <div className="text-sm font-medium text-gray-600">{item.title}</div>
                  <div className={`text-3xl font-bold mt-2 mb-1 ${item.color}`}>{item.value}</div>
                  <div className="text-xs text-gray-500">{item.sub}</div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>

        {/* 消息通知 */}
        <Card className="lg:col-span-2 flex flex-col p-4 ring-0">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-emerald-500 rounded-full" />
              <h2 className="text-base font-bold text-gray-700">消息通知</h2>
            </div>
            <span className="text-xs text-muted-foreground flex items-center cursor-pointer hover:text-primary">更多 <ArrowRight className="w-3 h-3" /></span>
          </CardTitle>
          <CardContent className="p-0 space-y-3 flex-1 flex flex-col justify-center">
            {[
              { text: '[未读]您有新客户下单成...', time: '刚刚', unread: true },
              { text: '[未读]您有新客户下单成...', time: '1天前', unread: true },
              { text: '您有新客户下单成...', time: '1天前', unread: false },
              { text: '您有新客户下单成...', time: '09:05', unread: false, highlight: true },
            ].map((msg, i) => (
              <div key={i} className="flex justify-between items-center text-xs">
                <div className={`flex items-center gap-1 truncate max-w-[120px] ${msg.highlight ? 'text-emerald-500' : 'text-gray-600'}`}>
                  {msg.unread && <div className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />}
                  <span className="truncate">{msg.text}</span>
                </div>
                <span className="text-gray-400 whitespace-nowrap">{msg.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 帮助中心 */}
        <Card className="lg:col-span-2 flex flex-col p-4 ring-0">
          <CardTitle className="flex items-center gap-2">
            <div className="w-1 h-5 bg-emerald-500 rounded-full" />
            <h2 className="text-base font-bold text-gray-700">帮助中心</h2>
          </CardTitle>
          <CardContent className="p-0 flex-1 flex flex-col justify-center">
            <div className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-700 group-hover:text-emerald-600">视频中心</div>
                  <div className="text-xs text-gray-500">全面了解产品功能</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-500" />
            </div>

            <hr className="my-4 border-gray-100" />

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-700">400-669-7689</div>
                <div className="text-xs text-gray-500">7X24小时服务电话</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* 待办事项 */}
        <Card className="lg:col-span-8 flex flex-col p-4 ring-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-emerald-500 rounded-full" />
              <h2 className="text-base font-bold text-gray-700">待办事项</h2>
            </div>
            <RefreshCw className="w-3 h-3 text-gray-400 cursor-pointer hover:text-emerald-500" />
          </div>
          <CardContent className="p-0 flex-1 flex flex-col justify-between overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="min-w-[700px] lg:min-w-full">
              <div className="grid grid-cols-7 gap-4">
                {[
                  { label: '待发货', val: '0' },
                  { label: '退款/售后', val: '0' },
                  { label: '待确认', val: '2' },
                  { label: '库存告急', val: '3' },
                  { label: '待下架', val: '0' },
                  { label: '未处理留言', val: '1' },
                  { label: '待回访', val: '0' },
                ].map((item, i) => (
                  <div key={i} className="text-center bg-gray-50 rounded-lg p-3">
                    <div className="text-2xl font-semibold text-gray-700">{item.val}</div>
                    <div className="text-xs text-gray-500 mt-1 whitespace-nowrap">{item.label}</div>
                  </div>
                ))}
              </div>

              <hr className="my-4 border-gray-100" />

              <div className="grid grid-cols-7 gap-4">
                {[
                  { icon: ShoppingBag, label: '订单管理', href: '/admin/orders' },
                  { icon: Package, label: '商品列表', href: '/admin/products' },
                  { icon: PlusCircle, label: '添加商品', href: '/admin/products/add' },
                  { icon: Tags, label: '分类管理', href: '/admin/categories' },
                  { icon: FileText, label: '销售报表' },
                  { icon: Users, label: '客户管理' },
                  { icon: Store, label: '返回商城', href: '/' },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 cursor-pointer group">
                    {item.href ? (
                      <Link href={item.href} className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                          <item.icon className="w-6 h-6" />
                        </div>
                        <div className="text-xs text-gray-600 font-medium whitespace-nowrap">{item.label}</div>
                      </Link>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                          <item.icon className="w-6 h-6" />
                        </div>
                        <div className="text-xs text-gray-600 font-medium whitespace-nowrap">{item.label}</div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 预警信息 */}
        <Card className="lg:col-span-4 flex flex-col p-4 ring-0">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 bg-emerald-500 rounded-full" />
            <h2 className="text-base font-bold text-gray-700">预警信息</h2>
          </div>
          <CardContent className="p-0 flex-1">
            <div className="grid grid-cols-3 gap-3 h-full">
              {[
                { val: '2件', label: '库存预警', alert: true },
                { val: '0件', label: '库存不足', alert: false },
                { val: '5单', label: '待发货订单', alert: true },
                { val: '0笔', label: '退款申请', alert: false },
                { val: '1个', label: '新用户注册', alert: false },
                { val: '0条', label: '未读评价', alert: false },
                { val: '正常', label: '系统状态', alert: false },
                { val: '正常', label: '支付接口', alert: false },
                { val: '0项', label: '异常日志', alert: false },
              ].map((item, i) => (
                <div
                  key={i}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border border-gray-100 ${item.alert ? 'bg-rose-50' : 'bg-gray-50'
                    }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    {item.alert && <AlertCircle className="w-3.5 h-3.5 text-rose-500" />}
                    <span className={`text-sm font-bold ${item.alert ? 'text-rose-600' : 'text-gray-700'}`}>
                      {item.val}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap">{item.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* 待办事项 Chart */}
        <Card className="lg:col-span-6 flex flex-col p-4 ring-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-emerald-500 rounded-full" />
              <h2 className="text-base font-bold text-gray-700">支付订单</h2>
            </div>
            <div className="flex items-center gap-2">
              <select className="text-xs border border-emerald-200 text-emerald-600 rounded px-2 py-1 bg-emerald-50 outline-none">
                <option>最近一月</option>
              </select>
            </div>
          </div>
          <CardContent className="h-full flex flex-col px-0 sm:px-4">
            <div className="flex-1 min-h-[200px] w-full">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trendData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} dy={10} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} width={25} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} width={40} tickFormatter={(value) => value >= 10000 ? `${value / 10000}万` : value} />
                  <RechartsTooltip formatter={(value: any, name: any) => [name === 'amount' ? `¥${Number(value).toLocaleString()}` : value, name === 'amount' ? '支付金额' : '支付订单']} labelFormatter={(label: any) => `日期: ${label}`} />
                  <Area yAxisId="left" type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorOrders)" />
                  <Area yAxisId="right" type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-3 h-1 bg-blue-500 rounded-full" /> 支付订单
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-3 h-1 bg-emerald-500 rounded-full" /> 支付金额
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Circular Charts */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <Card className="flex-1 flex flex-col p-4 ring-0">
            <CardTitle className="flex items-center gap-2">
              <div className="w-1 h-5 bg-emerald-500 rounded-full" />
              <h2 className="text-base font-bold text-gray-700">支付单数/总单数</h2>
            </CardTitle>
            <CardContent className="h-full flex flex-col justify-center p-0">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">支付单数</div>
                  <div className="text-2xl font-bold text-emerald-500">119单</div>
                </div>
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-gray-100"
                      strokeWidth="4"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-emerald-500"
                      strokeWidth="4"
                      strokeDasharray="85, 100"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute text-[10px] font-medium text-gray-600">85.00%</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 flex flex-col p-4 ring-0">
            <CardTitle className="flex items-center gap-2">
              <div className="w-1 h-5 bg-emerald-500 rounded-full" />
              <h2 className="text-base font-bold text-gray-700">支付金额/总金额</h2>
            </CardTitle>
            <CardContent className="h-full flex flex-col justify-center p-0">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-sm text-gray-500">支付金额</div>
                  <div className="text-2xl font-bold text-emerald-500">5555.97元</div>
                </div>
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-gray-100"
                      strokeWidth="4"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-emerald-500"
                      strokeWidth="4"
                      strokeDasharray="85, 100"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute text-[10px] font-medium text-gray-600">85.00%</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pie Chart */}
        <Card className="lg:col-span-4 flex flex-col p-4 ring-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1 h-5 bg-emerald-500 rounded-full" />
              <h2 className="text-base font-bold text-gray-700">支付渠道</h2>
            </div>
            <div className="flex items-center gap-2">
              <select className="text-xs border border-emerald-200 text-emerald-600 rounded px-2 py-1 bg-white outline-none">
                <option>近7天</option>
              </select>
              <select className="text-xs border border-emerald-200 text-emerald-600 rounded px-2 py-1 bg-white outline-none">
                <option>一级分类</option>
              </select>
              <select className="text-xs border border-emerald-200 text-emerald-600 rounded px-2 py-1 bg-white outline-none">
                <option>全部</option>
              </select>
            </div>
          </div>
          <CardContent className="h-full flex flex-col">
            <div className="flex-1 min-h-[200px] w-full">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="value"
                    labelLine={true}
                    label={({ name }) => name}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-y-2 mt-4 px-2">
              {pieData.map((item, i) => (
                <div key={i} className="flex items-center gap-1.5 text-[10px] text-gray-600">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
